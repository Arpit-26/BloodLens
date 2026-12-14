import os
import sys
import json
import pytest
from pydantic import ValidationError

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.services.extractor_pipeline import BloodReportExtractorPipeline
from app.services.parser import LabReportParser
from app.services.normalizer import ReportNormalizer
from app.schemas.report import (
    ReportResponse,
    LabResult,
    EXTRACTION_CONTRACT_VERSION,
)

FIXTURES_DIR = os.path.join(os.path.dirname(__file__), "fixtures")

CANONICAL_TOP_LEVEL_KEYS = {"report", "summary", "results", "extraction"}

CANONICAL_REPORT_KEYS = {
    "report_id", "file_name", "file_size_bytes", "lab_name", "report_number",
    "patient", "dates", "ordering", "specimen"
}

CANONICAL_PATIENT_KEYS = {"name", "patient_id", "date_of_birth", "age", "gender"}
CANONICAL_DATES_KEYS = {"collected", "received", "reported"}
CANONICAL_ORDERING_KEYS = {"physician", "ordered_items"}
CANONICAL_SPECIMEN_KEYS = {"type", "id", "fasting"}

CANONICAL_SUMMARY_KEYS = {
    "total_tests", "within_range", "high", "low", "unknown", "informational", "abnormal", "abnormal_tests"
}

CANONICAL_RESULT_KEYS = {
    "id", "name", "result", "unit", "reference", "status",
    "concern", "report_flag", "context", "provenance", "requires_review"
}

CANONICAL_NAME_KEYS = {"raw", "display", "canonical", "source_marker"}
CANONICAL_VALUE_KEYS = {"type", "raw", "numeric", "text", "observations"}
CANONICAL_UNIT_KEYS = {"raw", "normalized"}
CANONICAL_REFERENCE_KEYS = {"raw", "low", "high", "operator", "categories"}
CANONICAL_CONTEXT_KEYS = {"panel", "subsection", "sample_type"}
CANONICAL_PROVENANCE_KEYS = {"page", "source_text", "bbox", "method", "confidence"}

FORBIDDEN_LEGACY_KEYS = {
    "test_name", "value", "value_text", "reference_range", "description",
    "interpretation", "clinical_description", "medical_advice", "diagnosis",
    "recommendation", "organ_system", "panel_summary", "rag_context"
}


def assert_canonical_contract(report: ReportResponse):
    """Enforces strict conformance with frozen canonical JSON contract."""
    # 1. Check top-level keys
    data = report.model_dump()
    assert set(data.keys()) == CANONICAL_TOP_LEVEL_KEYS, f"Unexpected top-level keys: {set(data.keys())}"

    # 2. Check report metadata structure
    rep = data["report"]
    assert set(rep.keys()) == CANONICAL_REPORT_KEYS
    assert set(rep["patient"].keys()) == CANONICAL_PATIENT_KEYS
    assert set(rep["dates"].keys()) == CANONICAL_DATES_KEYS
    assert set(rep["ordering"].keys()) == CANONICAL_ORDERING_KEYS
    assert set(rep["specimen"].keys()) == CANONICAL_SPECIMEN_KEYS

    # 3. Check summary structure and reconciliation invariant
    summary = data["summary"]
    assert set(summary.keys()) == CANONICAL_SUMMARY_KEYS
    assert summary["total_tests"] == (
        summary["within_range"]
        + summary["high"]
        + summary["low"]
        + summary["unknown"]
        + summary["informational"]
    )
    assert summary["abnormal"] == summary["high"] + summary["low"]
    assert len(summary["abnormal_tests"]) == summary["abnormal"]
    assert summary["total_tests"] == len(data["results"])

    # 4. Check results structure and fields
    seen_ids = set()
    for r in data["results"]:
        # Disallow legacy or medical enrichment keys
        for forbidden in FORBIDDEN_LEGACY_KEYS:
            assert forbidden not in r, f"Forbidden legacy key '{forbidden}' found in result {r.get('id')}"

        assert set(r.keys()) == CANONICAL_RESULT_KEYS
        assert set(r["name"].keys()) == CANONICAL_NAME_KEYS
        assert set(r["result"].keys()) == CANONICAL_VALUE_KEYS
        assert set(r["unit"].keys()) == CANONICAL_UNIT_KEYS
        assert set(r["reference"].keys()) == CANONICAL_REFERENCE_KEYS
        assert set(r["context"].keys()) == CANONICAL_CONTEXT_KEYS
        assert set(r["provenance"].keys()) == CANONICAL_PROVENANCE_KEYS

        # Status invariant
        assert r["status"] in ("WITHIN_RANGE", "HIGH", "LOW", "INFORMATIONAL", "UNKNOWN")
        assert isinstance(r["concern"], bool)
        if r["status"] in ("HIGH", "LOW"):
            assert r["name"]["display"] in summary["abnormal_tests"]

        # No duplicate result IDs
        assert r["id"] not in seen_ids, f"Duplicate result ID found: {r['id']}"
        seen_ids.add(r["id"])

        # Provenance existence
        assert r["provenance"]["page"] is not None
        assert r["provenance"]["method"] in ("pdf_text", "ocr")

    # 5. Roundtrip JSON serialization matches Pydantic contract
    json_str = report.model_dump_json()
    roundtrip = ReportResponse.model_validate_json(json_str)
    assert roundtrip.summary.total_tests == report.summary.total_tests


def test_contract_version_defined():
    """Verify explicit internal EXTRACTION_CONTRACT_VERSION is defined as '1.0'."""
    assert EXTRACTION_CONTRACT_VERSION == "1.0"


def test_schema_forbids_legacy_attributes():
    """Verify Pydantic extra='forbid' strictly rejects legacy and unknown attributes."""
    valid_name = {"raw": "Hemoglobin", "display": "Hemoglobin", "canonical": None, "source_marker": None}
    valid_val = {"type": "numeric", "raw": "14.2", "numeric": 14.2, "text": None, "observations": []}
    valid_unit = {"raw": "g/dL", "normalized": "g/dL"}
    valid_ref = {"raw": "12.0 - 15.0", "low": 12.0, "high": 15.0, "operator": None, "categories": []}
    valid_ctx = {"panel": "CBC", "subsection": None, "sample_type": None}
    valid_prov = {"page": 1, "source_text": "Hemoglobin 14.2 g/dL 12.0-15.0", "bbox": [], "method": "pdf_text", "confidence": 1.0}

    # Should succeed
    res = LabResult(
        id="test_hgb_1",
        name=valid_name,
        result=valid_val,
        unit=valid_unit,
        reference=valid_ref,
        status="WITHIN_RANGE",
        report_flag=None,
        context=valid_ctx,
        provenance=valid_prov,
        requires_review=False,
    )
    assert res.name.raw == "Hemoglobin"

    # Should raise ValidationError on legacy test_name attribute
    with pytest.raises(ValidationError):
        LabResult(
            id="test_hgb_2",
            test_name="Hemoglobin",
            name=valid_name,
            result=valid_val,
            unit=valid_unit,
            reference=valid_ref,
            status="WITHIN_RANGE",
            context=valid_ctx,
            provenance=valid_prov,
        )

    # Should raise ValidationError on medical enrichment attribute
    with pytest.raises(ValidationError):
        LabResult(
            id="test_hgb_3",
            name=valid_name,
            result=valid_val,
            unit=valid_unit,
            reference=valid_ref,
            status="WITHIN_RANGE",
            context=valid_ctx,
            provenance=valid_prov,
            clinical_description="Oxygen carrying protein in blood",
        )


def test_labcorp_1724_canonical_contract_and_invariants():
    """Verify 1724_fid.pdf strictly conforms to contract and preserves all frozen invariants."""
    pdf_path = os.path.join(FIXTURES_DIR, "1724_fid.pdf")
    with open(pdf_path, "rb") as f:
        pdf_bytes = f.read()

    report = BloodReportExtractorPipeline.process_pdf(pdf_bytes, filename="1724_fid.pdf")
    assert_canonical_contract(report)

    # Frozen Labcorp metrics
    assert report.summary.total_tests == 26
    assert report.summary.within_range == 18
    assert report.summary.high == 2
    assert report.summary.low == 0
    assert report.summary.unknown == 6
    assert report.summary.abnormal == 2

    # High results
    high_tests = [r for r in report.results if r.status == "HIGH"]
    assert len(high_tests) == 2
    cd8_abs = next(r for r in high_tests if "suppressor" in r.name.display.lower())
    assert cd8_abs.result.numeric == 1024.0
    assert cd8_abs.reference.low == 109.0
    assert cd8_abs.reference.high == 897.0
    assert cd8_abs.unit.raw == "/uL"

    cd8_pct = next(r for r in high_tests if "%" in r.name.display or "pos" in r.name.display.lower())
    assert cd8_pct.result.numeric == 44.5
    assert cd8_pct.reference.low == 12.0
    assert cd8_pct.reference.high == 35.5

    # UNKNOWN results
    unknown_tests = [r for r in report.results if r.status == "UNKNOWN"]
    assert len(unknown_tests) == 6
    unknown_names = [r.name.display for r in unknown_tests]
    for expected in ["Neutrophils", "Lymphs", "Monocytes", "Eos", "Basos"]:
        assert any(expected.lower() in n.lower() for n in unknown_names)


def test_arpit_canonical_contract():
    """Verify ARPIT (1).pdf strictly conforms to contract and extracts 70 results."""
    pdf_path = os.path.join(FIXTURES_DIR, "ARPIT (1).pdf")
    with open(pdf_path, "rb") as f:
        pdf_bytes = f.read()

    report = BloodReportExtractorPipeline.process_pdf(pdf_bytes, filename="ARPIT (1).pdf")
    assert_canonical_contract(report)
    assert report.summary.total_tests == 70


def test_sterling_canonical_contract():
    """Verify Sterling report strictly conforms to contract."""
    pdf_path = os.path.join(FIXTURES_DIR, "sterling-accuris-pathology-sample-report-unlocked.pdf")
    with open(pdf_path, "rb") as f:
        pdf_bytes = f.read()

    report = BloodReportExtractorPipeline.process_pdf(pdf_bytes, filename="sterling.pdf")
    assert_canonical_contract(report)
    assert report.summary.total_tests >= 80


def test_sample_blood_report_canonical_contract():
    """Verify synthetic sample_blood_report.pdf strictly conforms to contract."""
    pdf_path = os.path.join(FIXTURES_DIR, "sample_blood_report.pdf")
    if not os.path.exists(pdf_path):
        from tests.fixtures.generate_sample_pdf import create_sample_blood_report
        create_sample_blood_report(pdf_path)

    with open(pdf_path, "rb") as f:
        pdf_bytes = f.read()

    report = BloodReportExtractorPipeline.process_pdf(pdf_bytes, filename="sample_blood_report.pdf")
    assert_canonical_contract(report)
    assert report.summary.total_tests >= 20


def test_redpath_sample_canonical_contract():
    """Verify synthetic redpath_arpit_blood_report.pdf strictly conforms to contract."""
    pdf_path = os.path.join(FIXTURES_DIR, "redpath_arpit_blood_report.pdf")
    if not os.path.exists(pdf_path):
        from tests.fixtures.generate_redpath_pdf import generate_redpath_report_pdf
        generate_redpath_report_pdf(pdf_path)

    with open(pdf_path, "rb") as f:
        pdf_bytes = f.read()

    report = BloodReportExtractorPipeline.process_pdf(pdf_bytes, filename="redpath_arpit_blood_report.pdf")
    assert_canonical_contract(report)
    assert report.summary.total_tests > 0


def test_universal_arbitrary_report_canonical_contract():
    """Verify arbitrary international lab report table normalization conforms to contract."""
    raw_table = [
        ["Investigation / Test", "Result", "Unit", "Biological Reference Range"],
        ["CARDIOVASCULAR & INFLAMMATORY MARKERS", "", "", ""],
        ["High Sensitivity Troponin I", "48.5", "ng/L", "< 14.0"],
        ["Plasma Homocysteine", "18.2", "umol/L", "5.0 - 15.0"],
        ["Procalcitonin (PCT)", "0.08", "ng/mL", "< 0.50"],
    ]
    raw_items = LabReportParser.parse_from_tables([raw_table])
    normalized = ReportNormalizer.normalize_items(raw_items)

    assert len(normalized) == 3
    for r in normalized:
        assert isinstance(r, LabResult)
        assert r.status in ("WITHIN_RANGE", "HIGH", "LOW", "INFORMATIONAL", "UNKNOWN")
        assert r.provenance.page is not None
        assert r.name.display is not None
