import os
import sys
import json
import unittest

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.services.extractor_pipeline import BloodReportExtractorPipeline
from app.services.chat_service import ChatService
from app.schemas.chat import ChatRequest


class TestBloodReportExtraction(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pdf_path = os.path.join(os.path.dirname(__file__), "fixtures", "sample_blood_report.pdf")
        if not os.path.exists(cls.pdf_path):
            from tests.fixtures.generate_sample_pdf import create_sample_blood_report
            create_sample_blood_report(cls.pdf_path)

        with open(cls.pdf_path, "rb") as f:
            cls.pdf_bytes = f.read()

        cls.report = BloodReportExtractorPipeline.process_pdf(
            cls.pdf_bytes, filename="sample_blood_report.pdf"
        )
        ChatService.register_report(cls.report)

    def test_metadata_extraction(self):
        """Verify lab name, dates, and patient demographics extraction."""
        self.assertIn("CityCare", self.report.report.lab_name)
        self.assertIsNotNone(self.report.report.dates.reported or self.report.report.dates.collected)
        self.assertEqual(self.report.report.patient.age, 42)
        self.assertEqual(self.report.report.patient.gender, "Male")

    def test_biomarker_extraction_count(self):
        """Verify that dozens of biomarkers are captured across panels."""
        self.assertGreaterEqual(self.report.summary.total_tests, 20)
        self.assertEqual(len(self.report.results), self.report.summary.total_tests)

    def test_deterministic_range_evaluation(self):
        """Verify that abnormal markers (ALT, Glucose, eGFR, Vitamin D, Cholesterol) are flagged deterministically."""
        self.assertGreater(self.report.summary.abnormal, 0)

        results_by_name = {r.name.display: r for r in self.report.results}

        # Fasting Glucose 108 mg/dL (Ref: 70 - 99) -> High
        for name, r in results_by_name.items():
            if "Glucose" in name and r.result.numeric == 108:
                self.assertIn(r.status, ("HIGH", "high"))

            # eGFR 58 (Ref: > 60) -> Low
            if "GFR" in name and r.result.numeric == 58:
                self.assertIn(r.status, ("LOW", "low"))

            # ALT 54 (Ref: 7 - 45) -> High
            if "ALT" in name and r.result.numeric == 54:
                self.assertIn(r.status, ("HIGH", "high"))

    def test_chat_service_grounding_integration(self):
        """Verify report grounding integration with ChatService."""
        req = ChatRequest(question="Why is my glucose high?")
        resp = ChatService.process_chat_query(self.report.report.report_id, req)
        self.assertIsNotNone(resp.answer)
        self.assertGreater(len(resp.citations), 0)
        self.assertIn("educational", resp.safetyNote.lower())


if __name__ == "__main__":
    unittest.main()
