import logging
from fastapi import FastAPI, UploadFile, File, HTTPException, status
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict, Any

from app.schemas.report import (
    ReportResponse,
    ReportMetadata,
    PatientMetadata,
    DateMetadata,
    OrderingMetadata,
    SpecimenMetadata,
    ExtractionSummary,
    ExtractionTelemetry,
    LabResult,
    ErrorResponse,
    ErrorDetail,
)
from app.schemas.chat import ChatRequest, ChatResponse
from app.services.extractor_pipeline import BloodReportExtractorPipeline
from app.services.parser import LabReportParser
from app.services.normalizer import ReportNormalizer
from app.services.chat_service import ChatService

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("bloodlens-api")

app = FastAPI(
    title="BloodLens Clinical Report Extraction API",
    description="High-precision clinical laboratory PDF extraction pipeline with deterministic range validation and RAG-ready context generation.",
    version="1.0.0",
)

# Enable CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "BloodLens Report Extraction Engine",
        "version": "1.0.0",
    }


@app.post(
    "/api/extract",
    response_model=ReportResponse,
    responses={
        400: {"model": ErrorResponse},
        413: {"model": ErrorResponse},
        500: {"model": ErrorResponse},
    },
    summary="Extract laboratory report from uploaded PDF into canonical JSON contract",
    description="Accepts a laboratory PDF report, extracts metadata and test results, validates reference intervals deterministically, and returns the frozen ReportResponse schema.",
)
async def extract_blood_report(
    file: UploadFile = File(..., description="PDF laboratory report file")
):
    # 1. Validate file extension and MIME type
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        return JSONResponse(
            status_code=status.HTTP_400_BAD_REQUEST,
            content={
                "error": {
                    "code": "INVALID_FILE_TYPE",
                    "message": "Invalid file format. Please upload a PDF document (.pdf).",
                    "details": ["Only .pdf files are supported."],
                }
            },
        )

    # 2. Read file content
    try:
        content = await file.read()
    except Exception as e:
        logger.error(f"Failed to read upload stream: {e}")
        return JSONResponse(
            status_code=status.HTTP_400_BAD_REQUEST,
            content={
                "error": {
                    "code": "FILE_READ_ERROR",
                    "message": "Failed to read uploaded file.",
                    "details": [str(e)],
                }
            },
        )

    # 3. File size check (25 MB max limit)
    max_size = 25 * 1024 * 1024
    if len(content) > max_size:
        return JSONResponse(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            content={
                "error": {
                    "code": "FILE_TOO_LARGE",
                    "message": "File exceeds maximum allowed size of 25 MB.",
                    "details": [],
                }
            },
        )

    if len(content) == 0:
        return JSONResponse(
            status_code=status.HTTP_400_BAD_REQUEST,
            content={
                "error": {
                    "code": "EMPTY_FILE",
                    "message": "Uploaded file is empty (0 bytes).",
                    "details": [],
                }
            },
        )

    # 4. Process through extraction pipeline
    try:
        logger.info(f"Processing report: {file.filename} ({len(content)} bytes)")
        response = BloodReportExtractorPipeline.process_pdf(content, filename=file.filename)
        logger.info(f"Successfully extracted {response.summary.total_tests} tests ({response.summary.abnormal} abnormal) from {file.filename}")
        ChatService.register_report(response)
        return response
    except Exception as e:
        logger.exception(f"Error processing PDF report: {e}")
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                "error": {
                    "code": "EXTRACTION_FAILED",
                    "message": "The report could not be reliably processed.",
                    "details": [str(e)],
                }
            },
        )


@app.get(
    "/api/reports/{report_id}",
    response_model=ReportResponse,
    summary="Retrieve extracted blood report by ID",
)
def get_report_by_id(report_id: str):
    report = ChatService.get_report(report_id)
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Report with ID '{report_id}' was not found in active session store."
        )
    return report


@app.post(
    "/api/reports/{report_id}/chat",
    response_model=ChatResponse,
    summary="Ask clinical question grounded in analyzed laboratory report",
    description="Conversational educational explainer grounded in active report findings with peer-reviewed medical citations.",
)
def ask_report_chat(report_id: str, payload: ChatRequest):
    try:
        return ChatService.process_chat_query(report_id=report_id, payload=payload)
    except KeyError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Report '{report_id}' not found in active session store. Please upload or analyze the report first."
        )
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        logger.exception(f"Chat service error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Unable to process question: {str(e)}"
        )


class RawTextExtractionRequest(BaseModel):
    text: str
    filename: str = "raw_report.txt"


@app.post("/api/extract/raw-text", response_model=ReportResponse)
def extract_from_raw_text(payload: RawTextExtractionRequest):
    """
    Direct extraction endpoint from raw text (useful for OCR pipelines or testing).
    """
    text = payload.text
    if not text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty.")

    metadata = LabReportParser.parse_metadata(text)
    text_items = LabReportParser.parse_from_text_lines(text)
    normalized = ReportNormalizer.normalize_items(text_items)

    within_range = sum(1 for r in normalized if r.status == "WITHIN_RANGE")
    high = sum(1 for r in normalized if r.status == "HIGH")
    low = sum(1 for r in normalized if r.status == "LOW")
    unknown = sum(1 for r in normalized if r.status == "UNKNOWN")
    abnormal = high + low
    abnormal_tests = [r.name.display for r in normalized if r.status in ("HIGH", "LOW")]

    resp = ReportResponse(
        report=ReportMetadata(
            report_id=f"rpt_raw_{hash(text) & 0xffffffff:x}",
            file_name=payload.filename,
            file_size_bytes=len(text.encode("utf-8")),
            lab_name=metadata.get("lab_name"),
            report_number=metadata.get("report_number"),
            patient=PatientMetadata(
                name=metadata.get("patient_name"),
                patient_id=metadata.get("patient_id"),
                date_of_birth=metadata.get("dob"),
                age=metadata.get("patient_age"),
                gender=metadata.get("patient_gender"),
            ),
            dates=DateMetadata(
                collected=metadata.get("date_collected"),
                received=metadata.get("date_received"),
                reported=metadata.get("date_reported"),
            ),
            ordering=OrderingMetadata(
                physician=metadata.get("ordering_physician"),
                ordered_items=metadata.get("ordered_items"),
            ),
            specimen=SpecimenMetadata(
                type=metadata.get("specimen_type"),
                id=metadata.get("specimen_id"),
                fasting=metadata.get("fasting"),
            ),
        ),
        summary=ExtractionSummary(
            total_tests=len(normalized),
            within_range=within_range,
            high=high,
            low=low,
            unknown=unknown,
            abnormal=abnormal,
            abnormal_tests=abnormal_tests,
        ),
        results=normalized,
        extraction=ExtractionTelemetry(
            status="complete" if normalized else "failed",
            pages_processed=1,
            ocr_pages=0,
            accepted_results=len(normalized),
            rejected_candidates=0,
            requires_review=sum(1 for r in normalized if r.requires_review),
            warnings=[],
            extraction_method="pdf_text",
        ),
    )
    ChatService.register_report(resp)
    return resp


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
