import os
import unittest
from app.services.extractor_pipeline import BloodReportExtractorPipeline
from app.schemas.report import ReportResponse


class TestLabcorp1724PdfRegression(unittest.TestCase):
    """
    Permanent regression test suite for 1724_fid.pdf (Labcorp CD4/CD8 Ratio Profile + CBC).
    Validates faithful extraction against the frozen canonical ReportResponse contract:
    - Exactly 26 results
    - 18 within_range, 2 high, 0 low, 6 unknown, 2 abnormal
    - Invariant: within_range + high + low + unknown == total_tests == 26
    - Footnote markers (01, 02) separated into name.source_marker and stripped from name.display
    - No footer contamination in names or source_text
    - Raw units and normalized units preserved without corruption
    - Accurate metadata: patient.name is null, report_number is '505271', specimen.type is null
    - No LLM clinical enrichment in extraction results
    """

    @classmethod
    def setUpClass(cls):
        cls.pdf_path = os.path.join(os.path.dirname(__file__), "fixtures", "1724_fid.pdf")
        if not os.path.exists(cls.pdf_path):
            raise FileNotFoundError(f"Regression PDF not found at {cls.pdf_path}")

        with open(cls.pdf_path, "rb") as f:
            cls.pdf_bytes = f.read()

        cls.report: ReportResponse = BloodReportExtractorPipeline.process_pdf(
            cls.pdf_bytes, filename="1724_fid.pdf"
        )
        cls.results = cls.report.results
        cls.by_display = {r.name.display.lower(): r for r in cls.results if r.name.display}
        cls.by_raw = {r.name.raw.lower(): r for r in cls.results}

    def test_schema_conformance(self):
        """Verifies report conforms strictly to ReportResponse Pydantic model."""
        self.assertIsInstance(self.report, ReportResponse)
        self.assertTrue(hasattr(self.report, "report"))
        self.assertTrue(hasattr(self.report, "summary"))
        self.assertTrue(hasattr(self.report, "results"))
        self.assertTrue(hasattr(self.report, "extraction"))

    def test_total_result_count_is_exactly_26(self):
        """Must extract exactly 26 results from the report."""
        self.assertEqual(len(self.results), 26)
        self.assertEqual(self.report.summary.total_tests, 26)

    def test_summary_counts_reconciliation(self):
        """18 within range + 2 high + 0 low + 6 unknown == 26 total, abnormal == 2."""
        self.assertEqual(self.report.summary.total_tests, 26)
        self.assertEqual(self.report.summary.within_range, 18)
        self.assertEqual(self.report.summary.high, 2)
        self.assertEqual(self.report.summary.low, 0)
        self.assertEqual(self.report.summary.unknown, 6)
        self.assertEqual(self.report.summary.abnormal, 2)
        
        # Invariant check
        self.assertEqual(
            self.report.summary.within_range + self.report.summary.high + self.report.summary.low + self.report.summary.unknown,
            self.report.summary.total_tests
        )

    def test_high_results_are_cd8_markers(self):
        """Exactly 2 results are HIGH: Abs. CD 8 Suppressor and % CD 8 Pos. Lymph."""
        high_results = [r for r in self.results if r.status == "HIGH"]
        self.assertEqual(len(high_results), 2)
        high_names = [r.name.display for r in high_results]
        self.assertTrue(any("cd 8 suppressor" in name.lower() or "cd8" in name.lower() for name in high_names))
        self.assertTrue(any("cd 8 pos" in name.lower() or "cd8 pos" in name.lower() for name in high_names))

        # Check values
        cd8_abs = next(r for r in high_results if "suppressor" in r.name.display.lower())
        self.assertEqual(cd8_abs.result.numeric, 1024.0)
        self.assertEqual(cd8_abs.reference.low, 109.0)
        self.assertEqual(cd8_abs.reference.high, 897.0)

        cd8_pct = next(r for r in high_results if "%" in r.name.display or "pos" in r.name.display.lower())
        self.assertEqual(cd8_pct.result.numeric, 44.5)
        self.assertEqual(cd8_pct.reference.low, 12.0)
        self.assertEqual(cd8_pct.reference.high, 35.5)

    def test_cd4_results_within_range(self):
        """Absolute CD 4 Helper and % CD 4 Pos. Lymph. and CD4/CD8 Ratio are within range."""
        cd4_abs = next(r for r in self.results if "cd 4 helper" in r.name.display.lower())
        self.assertEqual(cd4_abs.result.numeric, 987.0)
        self.assertEqual(cd4_abs.status, "WITHIN_RANGE")
        self.assertEqual(cd4_abs.unit.raw, "/uL")

        cd4_pct = next(r for r in self.results if "% cd 4 pos" in r.name.display.lower())
        self.assertEqual(cd4_pct.result.numeric, 42.9)
        self.assertEqual(cd4_pct.status, "WITHIN_RANGE")

        ratio = next(r for r in self.results if "cd4/cd8 ratio" in r.name.display.lower())
        self.assertEqual(ratio.result.numeric, 0.96)
        self.assertEqual(ratio.status, "WITHIN_RANGE")

    def test_unknown_results_preserved(self):
        """Preserves 'Not Estab.' for 5 differentials and 'Available upon request' for Immature Granulocytes."""
        unknown_results = [r for r in self.results if r.status == "UNKNOWN"]
        self.assertEqual(len(unknown_results), 6)

        not_estab_tests = [r for r in unknown_results if "not estab" in (r.reference.raw or "").lower()]
        self.assertEqual(len(not_estab_tests), 5)

        upon_request_test = next(r for r in unknown_results if "immature granulocytes" in r.name.display.lower())
        self.assertTrue("available upon request" in (upon_request_test.reference.raw or "").lower())

    def test_no_status_high_or_low_when_not_estab(self):
        """No result with reference 'Not Estab.' can have status HIGH or LOW."""
        for r in self.results:
            if r.reference.raw and "not estab" in r.reference.raw.lower():
                self.assertEqual(r.status, "UNKNOWN")
                self.assertIsNone(r.reference.low)
                self.assertIsNone(r.reference.high)

    def test_footnote_marker_separation(self):
        """Performing lab footnote markers (01, 02) separated into source_marker and stripped from display."""
        wbc = next(r for r in self.results if r.name.display == "WBC")
        self.assertEqual(wbc.name.source_marker, "02")
        self.assertTrue("02" in wbc.name.raw)

        cd4_pct = next(r for r in self.results if "% CD 4 Pos. Lymph." in r.name.display)
        self.assertEqual(cd4_pct.name.source_marker, "01")
        self.assertTrue("01" in cd4_pct.name.raw)

    def test_unit_normalization_no_corruption(self):
        """Units must not contain corruption artifacts like µgµ/µdµLµ."""
        for r in self.results:
            if r.unit.normalized:
                self.assertFalse("µgµ" in r.unit.normalized)
                self.assertFalse("µ%µ" in r.unit.normalized)
                self.assertFalse("µfµ" in r.unit.normalized)

        # Check specific expected units
        wbc = next(r for r in self.results if r.name.display == "WBC")
        self.assertEqual(wbc.unit.raw, "x10E3/uL")
        self.assertEqual(wbc.unit.normalized, "10³/µL")

        hgb = next(r for r in self.results if r.name.display == "Hemoglobin")
        self.assertEqual(hgb.unit.raw, "g/dL")
        self.assertEqual(hgb.unit.normalized, "g/dL")

    def test_metadata_correctness_and_no_hallucinations(self):
        """Extracts key-value metadata accurately without inventing names or specimen type."""
        rep = self.report.report
        self.assertEqual(rep.lab_name, "Labcorp")
        self.assertEqual(rep.report_number, "505271")
        self.assertIsNone(rep.patient.name)  # 'Sample Report, 505271' must NOT be patient name
        self.assertEqual(rep.patient.date_of_birth, "01/01/1970")
        self.assertEqual(rep.patient.age, 55)
        self.assertEqual(rep.patient.gender, "Female")
        self.assertEqual(rep.specimen.id, "021-988-9702-0")
        self.assertIsNone(rep.specimen.type)  # Must NOT infer 'Blood (Serum/Plasma)'
        self.assertEqual(rep.specimen.fasting, "Not Given")
        self.assertEqual(rep.dates.collected, "01/21/2025")
        self.assertEqual(rep.dates.received, "01/21/2025")
        self.assertEqual(rep.dates.reported, "01/22/2025")
        self.assertEqual(rep.ordering.ordered_items, "CD4/CD8 Ratio Profile")
        self.assertIsNone(rep.patient.patient_id)

    def test_no_duplicate_result_ids(self):
        """All result IDs must be unique."""
        ids = [r.id for r in self.results]
        self.assertEqual(len(ids), len(set(ids)))

    def test_no_empty_test_names(self):
        """All results must have non-empty raw and display names."""
        for r in self.results:
            self.assertTrue(bool(r.name.raw.strip()))
            self.assertTrue(bool(r.name.display.strip()))

    def test_no_footer_contamination(self):
        """Display names and source_text must not contain footer contamination."""
        forbidden = [
            "disclaimer", "icon legend", "out of reference range",
            "critical or alert", "performing labs", "for inquiries"
        ]
        for r in self.results:
            for phrase in forbidden:
                self.assertNotIn(phrase, r.name.display.lower())
                self.assertNotIn(phrase, r.provenance.source_text.lower())

    def test_no_clinical_enrichment_in_extraction(self):
        """Extraction layer must not contain clinical descriptions, organ systems, or advice."""
        for r in self.results:
            self.assertFalse(hasattr(r, "clinical_description"))
            self.assertFalse(hasattr(r, "organ_system"))
            self.assertFalse(hasattr(r, "significance_note"))
            self.assertFalse(hasattr(r, "medical_explanation"))
            self.assertFalse(hasattr(r, "doctor_advice"))

    def test_provenance_and_confidence_present(self):
        """Every result must have page, method, and confidence."""
        for r in self.results:
            self.assertGreaterEqual(r.provenance.page, 1)
            self.assertIn(r.provenance.method, ["pdf_text", "ocr", "pdf_coordinate_layout"])
            self.assertGreaterEqual(r.provenance.confidence, 0.0)
            self.assertLessEqual(r.provenance.confidence, 1.0)


if __name__ == "__main__":
    unittest.main()
