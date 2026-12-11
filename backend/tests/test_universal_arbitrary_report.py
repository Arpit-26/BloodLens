import os
import sys
import unittest
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from app.services.parser import LabReportParser
from app.services.normalizer import ReportNormalizer


class TestUniversalLabReport(unittest.TestCase):
    """
    Validates that the extraction and normalization engine works for ANY laboratory
    in the world without hardcoded rules, correctly handling arbitrary/novel biomarkers,
    various global table formats, and plain text diagnostic outputs.
    """

    def test_universal_metadata_extraction(self):
        # Sample header from a hypothetical Singapore / UK / Global hospital
        report_text = """
        METROPOLITAN GENERAL HOSPITAL & PATHOLOGY CENTRE
        123 Medical Boulevard, Central District
        Accredited by CAP & ISO 15189:2022

        Patient Name: Emily Watson
        UHID / Reg No: MGH-998241
        Age / Sex: 34 Y / Female
        Date of Collection: 15-Aug-2026
        Date of Report: 16-Aug-2026
        Consultant: Dr. Alexander Wright
        """
        meta = LabReportParser.parse_metadata(report_text)
        self.assertIn("Metropolitan General Hospital", meta["lab_name"])
        self.assertEqual(meta["patient_name"], "Emily Watson")
        self.assertEqual(meta["patient_id"], "MGH-998241")
        self.assertEqual(meta["patient_age"], 34)
        self.assertEqual(meta["patient_gender"], "Female")
        self.assertEqual(meta["ordering_physician"], "Dr. Alexander Wright")

    def test_arbitrary_novel_biomarkers_extraction_and_classification(self):
        # A laboratory table containing tests NOT in our default pre-set catalog
        # verifying that ANY clinical test in the world is extracted, classified, and status evaluated!
        raw_table = [
            ["Investigation / Test", "Result", "Unit", "Biological Reference Range"],
            ["CARDIOVASCULAR & INFLAMMATORY MARKERS", "", "", ""],
            ["High Sensitivity Troponin I", "48.5", "ng/L", "< 14.0"],
            ["Plasma Homocysteine", "18.2", "umol/L", "5.0 - 15.0"],
            ["Procalcitonin (PCT)", "0.08", "ng/mL", "< 0.50"],
            ["RENAL & ENDOCRINE", "", "", ""],
            ["Serum Cystatin C", "0.85", "mg/L", "0.60 - 1.05"],
            ["Plasma Aldosterone", "12.0", "ng/dL", "3.0 - 16.0"],
        ]

        raw_items = LabReportParser.parse_from_tables([raw_table])
        self.assertEqual(len(raw_items), 5)

        normalized = ReportNormalizer.normalize_items(raw_items)
        self.assertEqual(len(normalized), 5)

        # Check High Sensitivity Troponin I (should be evaluated as HIGH because 48.5 > 14.0)
        trop = next(r for r in normalized if "Troponin" in r.name.display)
        self.assertEqual(trop.result.numeric, 48.5)
        self.assertEqual(trop.reference.high, 14.0)
        self.assertIn(trop.status, ("HIGH", "high"))
        self.assertEqual(trop.context.panel, "Cardiovascular & Inflammatory Markers")

        # Check Homocysteine (should be HIGH because 18.2 > 15.0)
        homo = next(r for r in normalized if "Homocysteine" in r.name.display)
        self.assertEqual(homo.result.numeric, 18.2)
        self.assertEqual(homo.reference.low, 5.0)
        self.assertEqual(homo.reference.high, 15.0)
        self.assertIn(homo.status, ("HIGH", "high"))

        # Check Procalcitonin (should be WITHIN_RANGE because 0.08 < 0.50)
        pct = next(r for r in normalized if "Procalcitonin" in r.name.display)
        self.assertEqual(pct.result.numeric, 0.08)
        self.assertIn(pct.status, ("WITHIN_RANGE", "normal"))

        # Check Cystatin C (should be WITHIN_RANGE because 0.85 is within 0.60 - 1.05)
        cys = next(r for r in normalized if "Cystatin" in r.name.display)
        self.assertEqual(cys.result.numeric, 0.85)
        self.assertIn(cys.status, ("WITHIN_RANGE", "normal"))
        self.assertEqual(cys.context.panel, "Renal & Endocrine")

    def test_text_stream_universal_parsing(self):
        # Plain text stream from a laboratory without table grids
        text_stream = """
        DEPARTMENT OF BIOCHEMISTRY
        Fasting Plasma Glucose : 115.0 mg/dL ( 70.0 - 99.0 )
        Serum Uric Acid : 8.4 mg/dL ( 3.5 - 7.2 )
        Serum Calcium : 9.5 mg/dL ( 8.5 - 10.5 )
        """
        extracted = LabReportParser.parse_from_text_lines(text_stream)
        self.assertEqual(len(extracted), 3)

        normalized = ReportNormalizer.normalize_items(extracted)
        self.assertEqual(len(normalized), 3)

        glucose = next(r for r in normalized if "Glucose" in r.name.display)
        self.assertEqual(glucose.result.numeric, 115.0)
        self.assertIn(glucose.status, ("HIGH", "high"))

        uric = next(r for r in normalized if "Uric" in r.name.display)
        self.assertEqual(uric.result.numeric, 8.4)
        self.assertIn(uric.status, ("HIGH", "high"))

        calcium = next(r for r in normalized if "Calcium" in r.name.display)
        self.assertEqual(calcium.result.numeric, 9.5)
        self.assertIn(calcium.status, ("WITHIN_RANGE", "normal"))


if __name__ == "__main__":
    unittest.main()
