import os
import json
import uuid
import asyncio
import logging
from pathlib import Path
from fastapi import FastAPI, UploadFile, File, HTTPException, status
from fastapi.responses import JSONResponse, StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict, Any, Optional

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
from app.services.extractor_pipeline import (
    BloodReportExtractorPipeline,
    InvalidLabReportError,
)
from app.services.parser import LabReportParser
from app.services.normalizer import ReportNormalizer
from app.services.chat_service import ChatService

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("bloodlens-api")

IS_PRODUCTION = os.getenv("ENV", "").lower() == "production" or os.getenv("ENVIRONMENT", "").lower() == "production"

app = FastAPI(
    title="BloodLens Clinical Report Extraction API",
    description="High-precision clinical laboratory PDF extraction pipeline with deterministic range validation and RAG-ready context generation.",
    version="1.0.0",
    docs_url=None if IS_PRODUCTION else "/docs",
    redoc_url=None if IS_PRODUCTION else "/redoc",
    openapi_url=None if IS_PRODUCTION else "/openapi.json",
)

_default_origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "https://blood-lens.vercel.app",
]
_extra_origins = [
    o.strip().rstrip("/")
    for o in os.getenv("ALLOWED_ORIGINS", "").split(",")
    if o.strip()
]
_site_origin = os.getenv("NEXT_PUBLIC_SITE_URL", "").strip().rstrip("/")
if _site_origin:
    _extra_origins.append(_site_origin)

# Enable CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=list(dict.fromkeys(_default_origins + _extra_origins)),
    allow_origin_regex=r"^https://blood-lens(-[a-z0-9-]+)?\.vercel\.app$",
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

_SAMPLE_REPORT_PATH = (
    Path(__file__).resolve().parent.parent
    / "tests"
    / "fixtures"
    / "sterling-accuris-pathology-sample-report-unlocked.pdf"
)
_CACHED_SAMPLE_REPORT: Optional[ReportResponse] = None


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
    except InvalidLabReportError as e:
        logger.warning(f"Rejected invalid PDF '{file.filename}': {e.code} - {e.message}")
        return JSONResponse(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            content={
                "error": {
                    "code": e.code,
                    "message": e.message,
                    "details": e.details,
                }
            },
        )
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


@app.post(
    "/api/extract/sample",
    response_model=ReportResponse,
    summary="Return the pre-loaded Sterling Accuris sample laboratory report without client upload",
)
def extract_sample_report():
    global _CACHED_SAMPLE_REPORT
    if not _SAMPLE_REPORT_PATH.exists():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Sample report fixture is not available on the server.",
        )

    if _CACHED_SAMPLE_REPORT is None:
        pdf_bytes = _SAMPLE_REPORT_PATH.read_bytes()
        _CACHED_SAMPLE_REPORT = BloodReportExtractorPipeline.process_pdf(
            pdf_bytes, filename="Sterling_Accuris_Pathology_Report.pdf"
        )

    session_report = _CACHED_SAMPLE_REPORT.model_copy(deep=True)
    session_report.report.report_id = f"rpt_sample_{uuid.uuid4().hex[:10]}"
    ChatService.register_report(session_report)
    return session_report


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


@app.post(
    "/api/reports/{report_id}/chat/stream",
    summary="Stream grounded clinical Q&A response for an analyzed report (NDJSON)",
)
async def stream_report_chat(report_id: str, payload: ChatRequest):
    try:
        chat_res = ChatService.process_chat_query(report_id=report_id, payload=payload)
    except KeyError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Report '{report_id}' not found in active session store. Please upload or analyze the report first.",
        )
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.exception(f"Chat stream service error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Unable to process question: {str(e)}",
        )

    async def event_stream():
        text = chat_res.answer or ""
        # Stream in smooth small chunks while preserving exact markdown formatting
        chunk_size = 18
        for i in range(0, len(text), chunk_size):
            piece = text[i : i + chunk_size]
            yield json.dumps({"type": "token", "text": piece}) + "\n"
            await asyncio.sleep(0.015)

        yield json.dumps({
            "type": "done",
            "conversation_id": chat_res.conversation_id,
            "answer": chat_res.answer,
            "citations": [c.model_dump() for c in chat_res.citations],
            "safetyNote": chat_res.safetyNote,
            "followUpSuggestions": chat_res.followUpSuggestions,
        }) + "\n"

    return StreamingResponse(event_stream(), media_type="application/x-ndjson")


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
    informational = sum(1 for r in normalized if r.status == "INFORMATIONAL")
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
            informational=informational,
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
