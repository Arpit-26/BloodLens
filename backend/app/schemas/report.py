from typing import List, Optional, Dict, Any, Union, Literal
from pydantic import BaseModel, Field, ConfigDict

EXTRACTION_CONTRACT_VERSION: str = "1.0"


class PatientMetadata(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: Optional[str] = Field(None, description="Patient full name if explicitly stated")
    patient_id: Optional[str] = Field(None, description="Patient MRN / UHID / ID")
    date_of_birth: Optional[str] = Field(None, description="Date of birth")
    age: Optional[int] = Field(None, description="Patient age in years")
    gender: Optional[str] = Field(None, description="Biological sex / gender")


class DateMetadata(BaseModel):
    model_config = ConfigDict(extra="forbid")

    collected: Optional[str] = Field(None, description="Specimen collection date")
    received: Optional[str] = Field(None, description="Specimen receipt date")
    reported: Optional[str] = Field(None, description="Final laboratory report verification date")


class OrderingMetadata(BaseModel):
    model_config = ConfigDict(extra="forbid")

    physician: Optional[str] = Field(None, description="Ordering provider")
    ordered_items: Optional[Union[List[str], str]] = Field(None, description="Test panel or ordered items description")


class SpecimenMetadata(BaseModel):
    model_config = ConfigDict(extra="forbid")

    type: Optional[str] = Field(None, description="Explicit specimen matrix type (e.g. Plasma, Whole Blood)")
    id: Optional[str] = Field(None, description="Laboratory specimen identifier")
    fasting: Optional[str] = Field(None, description="Fasting status if reported")


class ReportMetadata(BaseModel):
    model_config = ConfigDict(extra="forbid")

    report_id: str = Field(..., description="Unique extraction session identifier")
    file_name: str = Field(..., description="Uploaded PDF file name")
    file_size_bytes: Optional[int] = Field(None, description="Uploaded file size in bytes")
    lab_name: Optional[str] = Field(None, description="Performing laboratory or healthcare institution")
    report_number: Optional[str] = Field(None, description="Laboratory report / accession number")
    patient: PatientMetadata
    dates: DateMetadata
    ordering: OrderingMetadata
    specimen: SpecimenMetadata


class ExtractionSummary(BaseModel):
    model_config = ConfigDict(extra="forbid")

    total_tests: int = Field(0, description="Total extracted laboratory results")
    within_range: int = Field(0, description="Total tests deterministically classified as WITHIN_RANGE")
    high: int = Field(0, description="Total tests deterministically classified as HIGH")
    low: int = Field(0, description="Total tests deterministically classified as LOW")
    unknown: int = Field(0, description="Total tests with UNKNOWN or unestablished reference status")
    informational: int = Field(0, description="Total descriptive/qualitative results without reference ranges")
    abnormal: int = Field(0, description="Total out-of-range tests (high + low)")
    abnormal_tests: List[str] = Field(default_factory=list, description="List of display names for abnormal tests")


class ObservationItem(BaseModel):
    model_config = ConfigDict(extra="forbid")

    value_numeric: Optional[float] = Field(None, description="Numeric value if parsed")
    value_text: Optional[str] = Field(None, description="Observation string value")
    unit_raw: Optional[str] = Field(None, description="Raw unit string")
    unit_normalized: Optional[str] = Field(None, description="Normalized unit string")


class ResultName(BaseModel):
    model_config = ConfigDict(extra="forbid")

    raw: str = Field(..., description="Exact raw test name as printed on the laboratory report")
    display: str = Field(..., description="Cleaned display test name with footnote markers stripped")
    canonical: Optional[str] = Field(None, description="Standardized canonical test name or null if uncertain")
    source_marker: Optional[str] = Field(None, description="Footnote or performing lab marker (e.g. '01', '02')")


class ResultValue(BaseModel):
    model_config = ConfigDict(extra="forbid")

    type: str = Field("numeric", description="Result type: numeric, text, categorical, qualitative, semi_quantitative, ratio, range, multi_value")
    raw: Optional[str] = Field(None, description="Exact raw result string as printed on the report")
    numeric: Optional[float] = Field(None, description="Parsed numeric value if applicable")
    text: Optional[str] = Field(None, description="Text value if qualitative or non-numeric")
    observations: List[ObservationItem] = Field(default_factory=list, description="Sub-observations for multi-value results")


class ResultUnit(BaseModel):
    model_config = ConfigDict(extra="forbid")

    raw: Optional[str] = Field(None, description="Raw measurement unit as printed on report")
    normalized: Optional[str] = Field(None, description="Normalized measurement unit without character corruption")


class ReferenceRange(BaseModel):
    model_config = ConfigDict(extra="forbid")

    raw: Optional[str] = Field(None, description="Printed raw reference interval string from report")
    low: Optional[float] = Field(None, description="Numeric lower reference boundary")
    high: Optional[float] = Field(None, description="Numeric upper reference boundary")
    operator: Optional[str] = Field(None, description="Operator for single-threshold ranges, e.g. '<', '>'")
    categories: List[Dict[str, Any]] = Field(default_factory=list, description="Categorical reference thresholds")


class ResultContext(BaseModel):
    model_config = ConfigDict(extra="forbid")

    panel: Optional[str] = Field(None, description="Detected clinical panel (e.g. CBC, KFT, LFT)")
    subsection: Optional[str] = Field(None, description="Department or section name if supported")
    sample_type: Optional[str] = Field(None, description="Specimen type if reported at result level")


class Provenance(BaseModel):
    model_config = ConfigDict(extra="forbid")

    page: Optional[int] = Field(1, description="Page number in PDF where test was detected")
    source_text: Optional[str] = Field("", description="Raw source text line or row snippet (no footers/legends)")
    bbox: List[float] = Field(default_factory=list, description="Bounding box [x0, y0, x1, y1] on page")
    method: Optional[str] = Field("pdf_text", description="'pdf_text' or 'ocr'")
    confidence: Optional[float] = Field(1.0, description="Extraction confidence score (0.0 - 1.0)")


class LabResult(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: str = Field(..., description="Unique slug or identifier for this test in the report")
    name: ResultName
    result: ResultValue
    unit: ResultUnit
    reference: ReferenceRange
    status: Literal["WITHIN_RANGE", "HIGH", "LOW", "INFORMATIONAL", "UNKNOWN"] = Field(
        "WITHIN_RANGE", description="Deterministic clinical status: WITHIN_RANGE, HIGH, LOW, INFORMATIONAL, UNKNOWN"
    )
    concern: bool = Field(False, description="Whether an out-of-range status warrants clinical discussion")
    report_flag: Optional[str] = Field(None, description="Printed flag from laboratory (e.g. 'H', 'L')")
    context: ResultContext
    provenance: Provenance
    requires_review: bool = Field(False, description="Flag indicating extraction requires clinical or manual review")


class ExtractionTelemetry(BaseModel):
    model_config = ConfigDict(extra="forbid")

    status: str = Field("complete", description="Extraction status: complete, partial, failed")
    pages_processed: int = Field(0, description="Number of pages evaluated")
    ocr_pages: int = Field(0, description="Number of pages processed with OCR")
    accepted_results: int = Field(0, description="Total valid result rows extracted")
    rejected_candidates: int = Field(0, description="Candidate rows rejected during parsing")
    requires_review: int = Field(0, description="Count of results requiring review")
    warnings: List[str] = Field(default_factory=list, description="Non-fatal extraction warnings")
    extraction_method: str = Field("pdf_text", description="Primary method: pdf_text, ocr, mixed")


class ReportResponse(BaseModel):
    """Frozen canonical report extraction response contract."""
    model_config = ConfigDict(extra="forbid")

    report: ReportMetadata
    summary: ExtractionSummary
    results: List[LabResult]
    extraction: ExtractionTelemetry


class ErrorDetail(BaseModel):
    model_config = ConfigDict(extra="forbid")

    code: str = Field(..., description="Standardized error code (e.g. EXTRACTION_FAILED)")
    message: str = Field(..., description="Human-readable explanation of error")
    details: List[str] = Field(default_factory=list, description="Specific error details")


class ErrorResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    error: ErrorDetail
