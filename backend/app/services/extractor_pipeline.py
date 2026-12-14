import re
import uuid
import time
import logging
from typing import Dict, Any, List
import pymupdf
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
)
from app.services.coordinate_extractor import CoordinateExtractorService
from app.services.pdf_extractor import PDFExtractorService
from app.services.parser import LabReportParser
from app.services.normalizer import ReportNormalizer
from app.utils.reference_ranges import match_biomarker

logger = logging.getLogger(__name__)


class InvalidLabReportError(Exception):
    """Raised when an uploaded file is not a valid or readable blood/laboratory report PDF."""

    def __init__(self, code: str, message: str, details: List[str] | None = None):
        super().__init__(message)
        self.code = code
        self.message = message
        self.details = details or []


_CLINICAL_UNIT_RE = re.compile(
    r"^(?:g/dl|mg/dl|ug/dl|µg/dl|ng/ml|pg/ml|u/l|iu/l|miu/l|uiu/ml|µiu/ml|microiu/ml|"
    r"fl|pg|mmol/l|umol/l|µmol/l|micromol/l|10\^?3/u?l|10³/µl|10\^?6/u?l|10⁶/µl|"
    r"/cmm|/ul|/µl|million/cmm|meq/l|mm/hr|mm/1st hr\.?|%|ratio|s/co|/hpf)$",
    re.IGNORECASE,
)

_LAB_DOC_SIGNALS = (
    "reference interval",
    "biological ref",
    "bio. ref",
    "bio.ref",
    "ref. interval",
    "reference range",
    "normal range",
    "ref range",
    "specimen",
    "sample type",
    "pathology",
    "hematology",
    "haematology",
    "biochemistry",
    "serology",
    "immunology",
    "complete blood count",
    "hemogram",
    "lipid profile",
    "liver function",
    "kidney function",
    "renal function",
    "thyroid",
    "hba1c",
    "diagnostics",
    "laboratory",
    "date collected",
    "collected on",
    "reported on",
    "patient name",
    "uhid",
    "mrn",
)


class BloodReportExtractorPipeline:
    """
    End-to-end laboratory extraction pipeline.
    Uses coordinate-aware layout reconstruction to faithfully extract tabular results,
    preserves raw report values and reference ranges, performs deterministic classification,
    and returns the frozen canonical ReportResponse contract.
    """

    @classmethod
    def validate_lab_report_document(
        cls,
        doc_text: str,
        normalized_results: List[LabResult],
    ) -> None:
        """
        Ensures the uploaded PDF is a readable clinical laboratory / blood report rather than
        an unrelated PDF (invoice, resume, article, blank/corrupt scan).
        """
        compact_text = re.sub(r"\s+", "", doc_text or "")
        if len(compact_text) < 25 and not normalized_results:
            raise InvalidLabReportError(
                code="UNREADABLE_DOCUMENT",
                message="No readable text could be extracted from this PDF. It may be blank, corrupted, or a low-resolution scan.",
                details=["Please upload a text-based laboratory PDF downloaded from your lab portal."],
            )

        if not normalized_results:
            raise InvalidLabReportError(
                code="NOT_A_LAB_REPORT",
                message="This PDF does not appear to be a valid blood or laboratory report.",
                details=[
                    "No laboratory test results, units, or reference intervals could be recognized in this document."
                ],
            )

        matched_biomarkers = sum(
            1
            for r in normalized_results
            if r.name.canonical or match_biomarker(r.name.display or r.name.raw)
        )
        clinical_units = sum(
            1
            for r in normalized_results
            if _CLINICAL_UNIT_RE.match((r.unit.normalized or r.unit.raw or "").strip())
        )
        text_lower = (doc_text or "").lower()
        doc_signals = sum(1 for kw in _LAB_DOC_SIGNALS if kw in text_lower)

        if matched_biomarkers == 0 and clinical_units == 0:
            raise InvalidLabReportError(
                code="NOT_A_LAB_REPORT",
                message="This PDF is not a valid blood or laboratory report.",
                details=[
                    "No recognized clinical blood markers or laboratory units were found in this document."
                ],
            )

        if doc_signals == 0 and matched_biomarkers < 2 and clinical_units < 2:
            raise InvalidLabReportError(
                code="NOT_A_LAB_REPORT",
                message="This PDF does not appear to be a valid blood or laboratory report.",
                details=[
                    "The document lacks laboratory headers, reference range sections, or sufficient clinical markers."
                ],
            )

    @classmethod
    def process_pdf(cls, file_bytes: bytes, filename: str = "report.pdf") -> ReportResponse:
        start_time = time.time()
        report_id = f"rpt_{uuid.uuid4().hex[:12]}"

        # 0. Verify valid PDF binary and readability
        if not file_bytes or not file_bytes.lstrip().startswith(b"%PDF-"):
            raise InvalidLabReportError(
                code="INVALID_FILE_TYPE",
                message="This file is not a valid PDF document.",
                details=["Uploaded bytes do not contain a valid PDF header."],
            )

        try:
            doc_check = pymupdf.open(stream=file_bytes, filetype="pdf")
            if doc_check.needs_pass:
                raise InvalidLabReportError(
                    code="UNREADABLE_DOCUMENT",
                    message="This PDF is password-protected and cannot be read.",
                    details=["Please upload an unlocked PDF copy of your laboratory report."],
                )
            pymupdf_full_text = "\n".join(page.get_text() for page in doc_check)
        except InvalidLabReportError:
            raise
        except Exception as e:
            raise InvalidLabReportError(
                code="UNREADABLE_DOCUMENT",
                message="This PDF file appears corrupted or unreadable.",
                details=[str(e)],
            )

        # 1. Attempt coordinate-aware layout reconstruction (PyMuPDF)
        coord_items = CoordinateExtractorService.extract_from_bytes(file_bytes)

        # 2. Extract raw text and tables for document metadata and fallback
        extraction_res = PDFExtractorService.extract_from_bytes(file_bytes, filename=filename)
        combined_text = extraction_res["combined_text"]
        tables = extraction_res["tables"]

        # 3. Extract Header Metadata (Lab name, Dates, Demographics)
        metadata = LabReportParser.parse_metadata(combined_text, pdf_text=pymupdf_full_text)

        # 4. Biomarkers: Prefer coordinate-aware extraction; fall back to table/text stream if empty
        if coord_items and len(coord_items) >= 1:
            all_raw_items = coord_items
            engine_name = "pdf_coordinate_layout"
        else:
            table_items = LabReportParser.parse_from_tables(tables)
            text_items = LabReportParser.parse_from_text_lines(combined_text)
            all_raw_items = table_items + text_items
            engine_name = extraction_res.get("engine", "pdfplumber")

        # 5. Normalize biomarkers, standardize units, calculate deterministic statuses
        normalized_results: List[LabResult] = ReportNormalizer.normalize_items(all_raw_items)

        # 5b. Validate that this PDF is an authentic, readable blood/lab report
        cls.validate_lab_report_document(
            doc_text=f"{pymupdf_full_text}\n{combined_text}",
            normalized_results=normalized_results,
        )

        # 6. Calculate statistics with strict reconciliation: within_range + high + low + unknown + informational == total
        total_tests = len(normalized_results)
        high_count = sum(1 for r in normalized_results if r.status == "HIGH")
        low_count = sum(1 for r in normalized_results if r.status == "LOW")
        in_range_count = sum(1 for r in normalized_results if r.status == "WITHIN_RANGE")
        unknown_count = sum(1 for r in normalized_results if r.status == "UNKNOWN")
        informational_count = sum(1 for r in normalized_results if r.status == "INFORMATIONAL")
        abnormal_results = [r for r in normalized_results if r.status in ("HIGH", "LOW")]
        abnormal_tests = [r.name.display for r in abnormal_results]

        if in_range_count + high_count + low_count + unknown_count + informational_count != total_tests:
            logger.error(
                f"Summary count validation failed: total={total_tests}, in_range={in_range_count}, "
                f"high={high_count}, low={low_count}, unknown={unknown_count}, informational={informational_count}"
            )

        # 7. Telemetry and Review Metrics
        requires_review_count = sum(1 for r in normalized_results if r.requires_review)
        ocr_pages_count = sum(1 for r in normalized_results if r.provenance.method == "ocr")

        processing_duration_ms = round((time.time() - start_time) * 1000, 2)
        total_pages = extraction_res.get("total_pages", 1)

        # Determine primary extraction method
        if ocr_pages_count >= total_pages and ocr_pages_count > 0:
            primary_method = "ocr"
        elif ocr_pages_count > 0:
            primary_method = "mixed"
        else:
            primary_method = "pdf_text"

        return ReportResponse(
            report=ReportMetadata(
                report_id=report_id,
                file_name=filename,
                file_size_bytes=len(file_bytes),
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
                    collected=metadata.get("date_collected") or metadata.get("collection_date"),
                    received=metadata.get("date_received"),
                    reported=metadata.get("date_reported") or metadata.get("report_date"),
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
                total_tests=total_tests,
                within_range=in_range_count,
                high=high_count,
                low=low_count,
                unknown=unknown_count,
                informational=informational_count,
                abnormal=len(abnormal_results),
                abnormal_tests=abnormal_tests,
            ),
            results=normalized_results,
            extraction=ExtractionTelemetry(
                status="complete",
                pages_processed=total_pages,
                ocr_pages=ocr_pages_count,
                accepted_results=len(normalized_results),
                rejected_candidates=max(0, len(all_raw_items) - len(normalized_results)),
                requires_review=requires_review_count,
                warnings=[],
                extraction_method=primary_method,
            ),
        )
