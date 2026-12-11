import os
import sys
import json

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.services.extractor_pipeline import BloodReportExtractorPipeline


def test_redpath_report():
    pdf_path = os.path.join(os.path.dirname(__file__), "fixtures", "redpath_arpit_blood_report.pdf")
    if not os.path.exists(pdf_path):
        from tests.fixtures.generate_redpath_pdf import generate_redpath_report_pdf
        generate_redpath_report_pdf(pdf_path)

    with open(pdf_path, "rb") as f:
        file_bytes = f.read()

    result = BloodReportExtractorPipeline.process_pdf(file_bytes, "redpath_arpit_blood_report.pdf")

    print(f"\n================ REDPATH EXTRACTION REPORT ================")
    print(f"Lab Name: {result.report.lab_name}")
    print(f"Patient ID: {result.report.patient.patient_id} | Age: {result.report.patient.age} | Gender: {result.report.patient.gender}")
    print(f"Report Date: {result.report.dates.reported}")
    print(f"Total Tests Extracted: {result.summary.total_tests}")
    print(f"In Range: {result.summary.within_range} | High: {result.summary.high} | Low: {result.summary.low}")
    print(f"Abnormal Tests ({len(result.summary.abnormal_tests)}): {result.summary.abnormal_tests}")

    assert result.summary.total_tests > 0
    assert result.report.lab_name is not None
    assert len(result.results) == result.summary.total_tests


if __name__ == "__main__":
    test_redpath_report()
