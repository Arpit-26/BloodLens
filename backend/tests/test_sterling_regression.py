"""
Regression test suite for Sterling Accuris Pathology Sample Report.
Validates general-purpose extraction across:
- Multi-column differential counts (% + absolute count)
- Categorical blood typing (ABO Type "A", Rh Positive)
- Physical, chemical, and microscopic urine examination
- Qualitative / semi-quantitative assays (Glucose Present (+), Protein Absent)
- Hb Electrophoresis (Hb A, Hb A2, P2 Peak, P3 Peak, Foetal Hb)
- Serology assays with index ratios (HIV 0.070 S/Co)
- Provenance and absence of narrative/doctor false extractions
"""

import sys
import os
import pytest
from pathlib import Path

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from app.services.extractor_pipeline import BloodReportExtractorPipeline


STERLING_PDF_PATH = Path(__file__).parent / "fixtures" / "sterling-accuris-pathology-sample-report-unlocked.pdf"


@pytest.fixture(scope="module")
def extracted_report():
    if not STERLING_PDF_PATH.exists():
        pytest.skip(f"Sterling sample PDF not found at {STERLING_PDF_PATH}")
    pdf_bytes = STERLING_PDF_PATH.read_bytes()
    return BloodReportExtractorPipeline.process_pdf(pdf_bytes, filename=STERLING_PDF_PATH.name)


class TestSterlingPdfRegression:

    def test_total_result_count_is_comprehensive(self, extracted_report):
        """Sterling Accuris contains ~84 distinct test results across 19 pages."""
        assert extracted_report.summary.total_tests >= 80, (
            f"Expected at least 80 tests extracted, got {extracted_report.summary.total_tests}"
        )
        assert len(extracted_report.results) == extracted_report.summary.total_tests

    def test_cbc_panel_extraction(self, extracted_report):
        """Verifies standard CBC metrics on page 1."""
        res_map = {r.name.raw.lower(): r for r in extracted_report.results}

        assert "hemoglobin" in res_map or "hemoglobin (hgb)" in res_map
        hgb = res_map.get("hemoglobin") or res_map.get("hemoglobin (hgb)")
        assert hgb.result.numeric == 14.5
        assert hgb.unit.raw == "g/dL"
        assert "13.0" in hgb.reference.raw and "16.5" in hgb.reference.raw

        rbc = res_map.get("rbc count") or res_map.get("red blood cell count (rbc)")
        assert rbc is not None
        assert rbc.result.numeric == 4.79
        assert "million/cmm" in rbc.unit.raw.lower()

        hct = res_map.get("hematocrit") or res_map.get("packed cell volume (pcv)") or res_map.get("hematocrit (hct)")
        assert hct is not None
        assert hct.result.numeric == 43.3

    def test_multi_column_differential_count(self, extracted_report):
        """Verifies differential counts with both % and Absolute Count captured."""
        res_map = {r.name.raw.lower(): r for r in extracted_report.results}
        
        neutrophils = res_map.get("neutrophils")
        assert neutrophils is not None, "Neutrophils must be extracted"
        assert neutrophils.result.type == "multi_value"
        assert len(neutrophils.result.observations) == 2, (
            f"Expected 2 observations for Neutrophils (% and Absolute Count), got {len(neutrophils.result.observations)}"
        )
        
        obs_percent = next((o for o in neutrophils.result.observations if "%" in (o.unit_raw or "")), None)
        obs_abs = next((o for o in neutrophils.result.observations if "/cmm" in (o.unit_raw or "")), None)
        assert obs_percent is not None, "Differential percentage observation missing"
        assert obs_percent.value_numeric == 73.0

        assert obs_abs is not None, "Absolute count observation missing"
        assert obs_abs.value_numeric == 7716.0
        assert "40 - 80" in neutrophils.reference.raw or "2000 - 6700" in neutrophils.reference.raw

    def test_categorical_blood_group(self, extracted_report):
        """Verifies categorical ABO Type 'A' and Rh Positive are extracted with correct classification."""
        res_map = {r.name.raw.lower(): r for r in extracted_report.results}

        abo = res_map.get("abo type")
        assert abo is not None, "ABO Type test missing"
        assert abo.result.type == "categorical"
        assert 'A' in str(abo.result.raw)
        assert abo.status == "INFORMATIONAL"
        assert abo.concern is False

        rh = res_map.get("rh (d) type") or res_map.get("rh(d) type")
        assert rh is not None, "Rh Type test missing"
        assert rh.result.type in ("qualitative", "categorical")
        assert "positive" in str(rh.result.raw).lower()
        assert rh.status == "INFORMATIONAL"
        assert rh.concern is False

    def test_audit_classification_fixes(self, extracted_report):
        """Verifies HDL 60, Up-to ratios, and T4 unit review check from the audit."""
        res_map = {r.name.display.lower(): r for r in extracted_report.results}

        hdl = res_map.get("hdl cholesterol")
        assert hdl is not None
        assert hdl.status == "WITHIN_RANGE"
        assert hdl.concern is False

        chol_hdl = res_map.get("chol/hdl ratio")
        assert chol_hdl is not None
        assert chol_hdl.status == "WITHIN_RANGE"
        assert chol_hdl.reference.high == 5.0

        ldl_hdl = res_map.get("ldl/hdl ratio")
        assert ldl_hdl is not None
        assert ldl_hdl.status == "WITHIN_RANGE"
        assert ldl_hdl.reference.high == 3.5

        t4 = res_map.get("t4 - thyroxine")
        assert t4 is not None
        assert t4.requires_review is True

    def test_urine_examination_dipstick_and_microscopy(self, extracted_report):
        """Verifies qualitative, semi-quantitative, and microscopy range tests in urine panel."""
        res_map = {r.name.raw.lower(): r for r in extracted_report.results}

        # Qualitative / semi-quantitative dipstick
        glucose = res_map.get("urine glucose") or next((r for r in extracted_report.results if "glucose" in r.name.raw.lower()), None)
        assert glucose is not None, "Urine Glucose test missing"
        assert glucose.result.type == "semi_quantitative"
        assert "+" in str(glucose.result.raw)

        protein = res_map.get("urine protein")
        assert protein is not None, "Urine Protein test missing"
        assert protein.result.type == "qualitative"
        assert "absent" in str(protein.result.raw).lower()

        # Microscopic range
        pus = res_map.get("pus cells")
        assert pus is not None, "Pus Cells test missing"
        assert pus.result.type == "range"
        assert str(pus.result.raw).strip() == "1-2"

        red_cells = res_map.get("red cells")
        assert red_cells is not None, "Red Cells test missing"
        assert "nil" in str(red_cells.result.raw).lower()

    def test_hb_electrophoresis_peaks_preserved(self, extracted_report):
        """Verifies that HPLC / Electrophoresis peaks are preserved and not collapsed."""
        res_map = {r.name.raw.lower(): r for r in extracted_report.results}

        p2 = res_map.get("p2 peak")
        assert p2 is not None, "P2 Peak must be extracted"
        assert p2.result.numeric == 5.5

        p3 = res_map.get("p3 peak")
        assert p3 is not None, "P3 Peak must be extracted"
        assert p3.result.numeric == 5.2

    def test_serology_index_and_reference(self, extracted_report):
        """Verifies serology index and reference range preservation."""
        hiv = next((r for r in extracted_report.results if "hiv" in r.name.raw.lower()), None)
        assert hiv is not None, "HIV assay must be extracted"
        assert hiv.result.numeric == 0.070
        assert "S/Co" in (hiv.unit.raw or "")
        assert "Non Reactive" in hiv.reference.raw

    def test_reference_range_exact_preservation(self, extracted_report):
        """Verifies that stated laboratory reference ranges are preserved without textbook substitution."""
        res_map = {r.name.raw.lower(): r for r in extracted_report.results}

        # Albumin in Sterling is 3.5 - 5.0 (whereas in Arpit it is 3.5 - 5.2)
        albumin = res_map.get("albumin")
        assert albumin is not None
        assert "3.5 - 5.0" in albumin.reference.raw

        # TSH reference range in Sterling is 0.35 - 4.94
        tsh = res_map.get("tsh - thyroid stimulating hormone") or res_map.get("thyroid stimulating hormone (tsh)") or res_map.get("tsh")
        assert tsh is not None
        assert "0.35 - 4.94" in tsh.reference.raw

        # Plasma Homocysteine in Sterling is 6.0 - 14.8
        homocysteine = res_map.get("homocysteine, serum") or res_map.get("plasma homocysteine")
        assert homocysteine is not None
        assert "6.0 - 14.8" in homocysteine.reference.raw

    def test_no_doctor_names_or_narrative_extracted(self, extracted_report):
        """Ensures signatures, footer doctors, and narrative interpretations are NOT extracted as tests."""
        for result in extracted_report.results:
            name = result.name.raw.lower()
            assert "dr." not in name, f"Doctor title found in test name: {result.name.raw}"
            assert "jatin" not in name, f"Doctor name found in test name: {result.name.raw}"
            assert "pranav" not in name, f"Doctor name found in test name: {result.name.raw}"
            assert "pathologist" not in name, f"Job title found in test name: {result.name.raw}"
            assert "spectrophotometry" not in name, f"Method found in test name: {result.name.raw}"
            assert "interpretation" != name, f"Interpretation header extracted as test: {result.name.raw}"

    def test_provenance_and_integrity(self, extracted_report):
        """Verifies that all extracted results have valid provenance metadata."""
        for result in extracted_report.results:
            assert result.name.raw.strip(), "Test name must not be blank"
            assert result.result.type in (
                "numeric", "text", "categorical", "qualitative", "semi_quantitative", "ratio", "range", "multi_value"
            ), f"Invalid result_type: {result.result.type} for {result.name.raw}"
            assert result.provenance.confidence >= 0.70, f"Confidence too low for {result.name.raw}: {result.provenance.confidence}"
