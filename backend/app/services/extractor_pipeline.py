import uuid
import time
import logging
from typing import Dict, Any, List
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

logger = logging.getLogger(__name__)


class BloodReportExtractorPipeline:
    """
    End-to-end laboratory extraction pipeline.
    Uses coordinate-aware layout reconstruction to faithfully extract tabular results,
    preserves raw report values and reference ranges, performs deterministic classification,
    and returns the frozen canonical ReportResponse contract.
    """

    @classmethod
    def process_pdf(cls, file_bytes: bytes, filename: str = "report.pdf") -> ReportResponse:
        start_time = time.time()
        report_id = f"rpt_{uuid.uuid4().hex[:12]}"

        # 1. Attempt coordinate-aware layout reconstruction (PyMuPDF)
        coord_items = CoordinateExtractorService.extract_from_bytes(file_bytes)

        # 2. Extract raw text and tables for document metadata and fallback
        extraction_res = PDFExtractorService.extract_from_bytes(file_bytes, filename=filename)
        combined_text = extraction_res["combined_text"]
        tables = extraction_res["tables"]

        # 3. Extract Header Metadata (Lab name, Dates, Demographics)
        try:
            import pymupdf
            doc_meta = pymupdf.open(stream=file_bytes, filetype="pdf")
            pymupdf_full_text = "\n".join(page.get_text() for page in doc_meta)
        except Exception:
            pymupdf_full_text = None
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

        # 6. Calculate statistics with strict reconciliation: within_range + high + low + unknown == total
        total_tests = len(normalized_results)
        high_count = sum(1 for r in normalized_results if r.status == "HIGH")
        low_count = sum(1 for r in normalized_results if r.status == "LOW")
        in_range_count = sum(1 for r in normalized_results if r.status == "WITHIN_RANGE")
        unknown_count = sum(1 for r in normalized_results if r.status == "UNKNOWN")
        abnormal_results = [r for r in normalized_results if r.status in ("HIGH", "LOW")]
        abnormal_tests = [r.name.display for r in abnormal_results]

        if in_range_count + high_count + low_count + unknown_count != total_tests:
            logger.error(
                f"Summary count validation failed: total={total_tests}, in_range={in_range_count}, "
                f"high={high_count}, low={low_count}, unknown={unknown_count}"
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
