import os
import sys
import unittest
from typing import Dict

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.services.extractor_pipeline import BloodReportExtractorPipeline
from app.services.coordinate_extractor import CoordinateExtractorService
from app.services.normalizer import ReportNormalizer
from app.schemas.report import LabResult


class TestArpitPdfRegression(unittest.TestCase):
    """
    Canonical regression test suite for ARPIT (1).pdf.
    Validates faithful extraction of exactly 70 laboratory result rows,
    correct field mapping, reference range preservation, deterministic classification,
    rejection of narrative commentary, and full source provenance.
    """

    @classmethod
    def setUpClass(cls):
        cls.pdf_path = os.path.join(os.path.dirname(__file__), "fixtures", "ARPIT (1).pdf")
        if not os.path.exists(cls.pdf_path):
            raise FileNotFoundError(f"Regression PDF not found at {cls.pdf_path}")

        with open(cls.pdf_path, "rb") as f:
            cls.pdf_bytes = f.read()

        # Run full end-to-end extraction pipeline
        cls.report = BloodReportExtractorPipeline.process_pdf(
            cls.pdf_bytes, filename="ARPIT (1).pdf"
        )
        cls.results = cls.report.results
        cls.results_by_raw = {r.name.raw: r for r in cls.results}

    # -------------------------------------------------------------
    # 1. Total Result Count and Panel Breakdown
    # -------------------------------------------------------------
    def test_total_result_count_is_exactly_70(self):
        """Must extract exactly 70 valid laboratory test rows; not 46, not 71."""
        self.assertEqual(
            len(self.results),
            70,
            f"Expected exactly 70 extracted biomarker rows, but found {len(self.results)}."
        )

    def test_panel_counts_breakdown(self):
        """Expected counts by section:
        CBC: 22, HbA1c: 3, ESR: 1, CRP: 1, KFT: 12, LFT: 12,
        Lipid Profile: 9, Iron Profile: 5, Vitamin B12: 1,
        Vitamin D: 1, Thyroid Profile: 3 (Total = 70)
        """
        counts: Dict[str, int] = {}
        for r in self.results:
            panel = r.context.panel
            counts[panel] = counts.get(panel, 0) + 1

        expected = {
            "CBC": 22,
            "HbA1c": 3,
            "ESR": 1,
            "CRP": 1,
            "KFT": 12,
            "LFT": 12,
            "Lipid Profile": 9,
            "Iron Profile": 5,
            "Vitamin B12": 1,
            "Vitamin D": 1,
            "Thyroid Profile": 3,
        }

        for panel_name, expected_count in expected.items():
            actual_count = counts.get(panel_name, 0)
            self.assertEqual(
                actual_count,
                expected_count,
                f"Panel '{panel_name}' count mismatch: expected {expected_count}, got {actual_count}."
            )

    # -------------------------------------------------------------
    # 2. Rejection of Fake / Narrative Rows
    # -------------------------------------------------------------
    def test_no_fake_narrative_or_reference_threshold_results(self):
        """The parser must NEVER create tests from reference group tables or narrative notes."""
        forbidden_substrings = [
            "Reference Group",
            "Non Diabetic Adults >=18 Years",
            "At Risk (Prediabetes)",
            "Diagnosing Diabetes",
            "Note",
            "Important Note",
            "Clinical Comments",
            "Diagnostic criteria as per",
            "Factors increasing ESR",
            "Decreased levels",
        ]
        all_raw_names = [r.name.raw for r in self.results]
        all_canon_names = [r.name.canonical for r in self.results if r.name.canonical]

        for forbidden in forbidden_substrings:
            for raw in all_raw_names:
                self.assertNotIn(
                    forbidden.lower(),
                    raw.lower(),
                    f"Forbidden narrative/threshold row '{raw}' was incorrectly extracted as a test."
                )
            for canon in all_canon_names:
                self.assertNotIn(
                    forbidden.lower(),
                    canon.lower(),
                    f"Forbidden narrative/threshold row mapped to canonical '{canon}'."
                )

    # -------------------------------------------------------------
    # 3. Field Mapping & Non-Collision Assertions
    # -------------------------------------------------------------
    def test_ast_alt_sgot_sgpt_ratio_are_three_separate_records(self):
        """AST (42.50), ALT (24.00), and SGOT/SGPT Ratio (1.77) must be 3 separate records."""
        ast = next((r for r in self.results if "AST" in r.name.raw or "Aspartate" in r.name.raw), None)
        alt = next((r for r in self.results if "ALT" in r.name.raw and "Ratio" not in r.name.raw), None)
        ratio = next((r for r in self.results if "SGOT/SGPT Ratio" in r.name.raw), None)

        self.assertIsNotNone(ast, "AST record is missing.")
        self.assertIsNotNone(alt, "ALT record is missing.")
        self.assertIsNotNone(ratio, "SGOT/SGPT Ratio record is missing.")

        self.assertAlmostEqual(ast.result.numeric, 42.50, places=2)
        self.assertAlmostEqual(alt.result.numeric, 24.00, places=2)
        self.assertAlmostEqual(ratio.result.numeric, 1.77, places=2)

        self.assertIn("AST", ast.name.canonical)
        self.assertIn("ALT", alt.name.canonical)
        self.assertIn("Ratio", ratio.name.canonical)

        # Make sure SGOT/SGPT Ratio did NOT clobber ALT
        self.assertNotEqual(alt.id, ratio.id)
        self.assertNotEqual(ast.id, alt.id)

    def test_estimated_average_glucose_is_not_fasting_blood_glucose(self):
        """Estimated Average Glucose (76.14) must NOT map to Fasting Blood Glucose."""
        eag = next((r for r in self.results if "Estimated Average Glucose" in r.name.raw), None)
        self.assertIsNotNone(eag, "Estimated Average Glucose is missing.")
        self.assertAlmostEqual(eag.result.numeric, 76.14, places=2)
        self.assertIn("Estimated Average Glucose", eag.name.canonical)
        self.assertNotIn("Fasting", eag.name.canonical)

    def test_hba1c_and_ifcc_are_separate_records(self):
        """HbA1c (4.28 %) and IFCC HbA1c (23 mmol/mol) must be separate records."""
        hba1c = next((r for r in self.results if "HbA1c (Glycosylated Hemoglobin)" in r.name.raw), None)
        ifcc = next((r for r in self.results if "IFCC" in r.name.raw), None)

        self.assertIsNotNone(hba1c, "HbA1c is missing.")
        self.assertIsNotNone(ifcc, "IFCC HbA1c is missing.")
        self.assertAlmostEqual(hba1c.result.numeric, 4.28, places=2)
        self.assertAlmostEqual(ifcc.result.numeric, 23.0, places=1)
        self.assertNotEqual(hba1c.id, ifcc.id)

    # -------------------------------------------------------------
    # 4. Deterministic Classification & Reference Range Preservation
    # -------------------------------------------------------------
    def test_hdl_is_not_classified_high(self):
        """HDL 43.60 mg/dL with report range 'Low < 40  High > 50' must NOT be HIGH."""
        hdl = next((r for r in self.results if "HDL Cholesterol" == r.name.raw), None)
        self.assertIsNotNone(hdl, "HDL Cholesterol is missing.")
        self.assertAlmostEqual(hdl.result.numeric, 43.60, places=2)
        self.assertNotEqual(
            hdl.status,
            "HIGH",
            "HDL 43.60 mg/dL was incorrectly classified as HIGH (expected WITHIN_RANGE)."
        )
        self.assertEqual(hdl.status, "WITHIN_RANGE")

    def test_reference_range_exact_preservation(self):
        """Report-specific ranges must NOT be replaced with generic textbook ranges."""
        # Albumin: report is 3.5-5.3 g/dL (generic would be 3.5-5.0)
        alb = next((r for r in self.results if "Serum Albumin" in r.name.raw), None)
        self.assertIsNotNone(alb, "Serum Albumin is missing.")
        self.assertIn("5.3", alb.reference.raw)
        self.assertEqual(alb.reference.high, 5.3)

        # TSH: report is 0.5 - 5.0 (generic would be 0.45-4.5)
        tsh = next((r for r in self.results if "Thyroid Stimulating Hormone" in r.name.raw), None)
        self.assertIsNotNone(tsh, "TSH is missing.")
        self.assertIn("0.5", tsh.reference.raw)
        self.assertIn("5.0", tsh.reference.raw)
        self.assertEqual(tsh.reference.low, 0.5)
        self.assertEqual(tsh.reference.high, 5.0)

    def test_vitamin_d_categories_and_no_critical_low(self):
        """Vitamin D (14.86 ng/mL) must preserve categories and classify as LOW without inventing CRITICAL_LOW."""
        vit_d = next((r for r in self.results if r.name.raw == "Vitamin D"), None)
        self.assertIsNotNone(vit_d, "Vitamin D is missing.")
        self.assertAlmostEqual(vit_d.result.numeric, 14.86, places=2)
        self.assertEqual(vit_d.status, "LOW")
        self.assertNotEqual(vit_d.status, "CRITICAL_LOW")
        self.assertGreater(len(vit_d.reference.categories), 0)
        category_names = [c["name"] for c in vit_d.reference.categories]
        self.assertIn("Deficiency", category_names)
        self.assertIn("Sufficient", category_names)

    # -------------------------------------------------------------
    # 5. Full Source Provenance
    # -------------------------------------------------------------
    def test_every_extracted_row_has_full_provenance(self):
        """Every extracted row must have page_number, source_text, source_bbox, and confidence."""
        for r in self.results:
            self.assertGreater(r.provenance.page, 0, f"Missing page number for {r.name.raw}")
            self.assertTrue(bool(r.provenance.source_text), f"Missing source text for {r.name.raw}")
            self.assertIsNotNone(r.provenance.bbox, f"Missing source bounding box for {r.name.raw}")
            self.assertEqual(len(r.provenance.bbox), 4, f"Invalid bbox for {r.name.raw}")
            self.assertGreaterEqual(r.provenance.confidence, 0.90)

    # -------------------------------------------------------------
    # 6. Specific Expected Values Check
    # -------------------------------------------------------------
    def test_all_expected_cbc_values(self):
        """Verify CBC values matching prompt expectations."""
        expected_cbc = {
            "Haemoglobin (Hb)": (15.1, "g/dL"),
            "RBC Count (Red Blood Cell Count)": (4.7, "10^6/µL"),
            "Packed Cell Volume (PCV)/Hematocrit (HCT)": (44.5, "%"),
            "Mean Corpuscular Volume (MCV)": (94.6, "fL"),
            "Mean Corpuscular Hemoglobin (MCH)": (32.2, "pg/cell"),
            "Mean Corpuscular Hb concentration (MCHC)": (33.93, "g/dL"),
            "Red Blood Cell Distribution Width Cofficient of Variation (RDW-CV)": (14.4, "%"),
            "Total Leukocyte Count (TLC/WBC COUNT)": (5.70, "10^3/µL"),
            "Neutrophils Count": (65.6, "%"),
            "Lymphocytes Count": (24.7, "%"),
            "Monocytes Count": (4.4, "%"),
            "Eosinophils Count": (4.5, "%"),
            "Basophils Count": (0.8, "%"),
            "Absolute Neutrophil Count": (3.74, "10^3/µL"),
            "Absolute Lymphocyte Count": (1.41, "10^3/µL"),
            "Absolute Monocyte Count": (0.25, "10^3ul"),
            "Absolute Eosinophils Count": (0.26, "10^3/ul"),
            "Absolute Basophil Count": (0.05, "10^3/µL"),
            "Platelet Count": (243.0, "10^3/µL"),
            "Mean Platelet Volume (MPV)": (10.2, "fL"),
            "Plateletcrit (PCT)": (0.25, "%"),
            "Platelet Distribution Width (PDW)": (17.4, "fL"),
        }
        for name, (expected_val, _) in expected_cbc.items():
            r = self.results_by_raw.get(name)
            self.assertIsNotNone(r, f"CBC marker '{name}' missing from extracted results.")
            self.assertAlmostEqual(r.result.numeric, expected_val, places=2)

    def test_all_expected_kft_values(self):
        """Verify KFT values matching prompt expectations."""
        expected_kft = {
            "Blood Urea": 30.00,
            "Blood Urea Nitrogen (BUN)": 14.02,
            "Serum Creatinine": 0.97,
            "Uric Acid (UA)": 4.93,
            "Total Calcium": 9.30,
            "Phosphorus -serum": 4.01,
            "Urea / Creatinine Ratio": 30.93,
            "Bun/ Creatinine Ratio": 14.45,
            "Sodium (Na+)": 139.70,
            "Potassium (K+)": 3.86,
            "Serum Chloride (Cl-)": 101.80,
            "eGFR": 99.43,
        }
        for name, expected_val in expected_kft.items():
            r = self.results_by_raw.get(name)
            self.assertIsNotNone(r, f"KFT marker '{name}' missing from extracted results.")
            self.assertAlmostEqual(r.result.numeric, expected_val, places=2)

    def test_all_expected_lft_values(self):
        """Verify LFT values matching prompt expectations."""
        expected_lft = {
            "Bilirubin Total": 1.06,
            "Bilirubin Direct (Conjugated)": 0.23,
            "Bilirubin (Indirect)": 0.83,
            "Aspartate Transaminase (AST/SGOT)": 42.50,
            "Alanine Amino Transferase (ALT/SGPT)": 24.00,
            "Alkaline Phosphatase (ALP)": 60.0,
            "Total Protein": 7.61,
            "Serum Albumin": 4.69,
            "Serum Globulin": 2.92,
            "Gamma Glutamyl Transferase (GGT)": 21.8,
            "SGOT/SGPT Ratio": 1.77,
            "Albumin/Globulin Ratio (A/G)": 1.61,
        }
        for name, expected_val in expected_lft.items():
            r = self.results_by_raw.get(name)
            self.assertIsNotNone(r, f"LFT marker '{name}' missing from extracted results.")
            self.assertAlmostEqual(r.result.numeric, expected_val, places=2)

    def test_all_expected_lipid_values(self):
        """Verify Lipid values matching prompt expectations."""
        expected_lipid = {
            "Total Cholesterol": 128.80,
            "Triglycerides (Tg)": 72.20,
            "HDL Cholesterol": 43.60,
            "LDL Cholesterol": 70.76,
            "VLDL - Cholesterol": 14.44,
            "Non HDL Cholesterol": 85.20,
            "Cholestrol/HDL-Cholestrol Ratio": 2.95,
            "LDL / HDL Cholestrol Ratio": 1.62,
            "HDL / LDL Cholestrol Ratio": 0.62,
        }
        for name, expected_val in expected_lipid.items():
            r = self.results_by_raw.get(name)
            self.assertIsNotNone(r, f"Lipid marker '{name}' missing from extracted results.")
            self.assertAlmostEqual(r.result.numeric, expected_val, places=2)

    def test_all_expected_iron_values(self):
        """Verify Iron values matching prompt expectations."""
        expected_iron = {
            "Iron": 91.60,
            "Total Iron Binding Capacity-(TIBC)": 298.50,
            "Unsaturated Iron Binding Capacity (UIBC)": 206.90,
            "% Transferrin Saturation": 30.69,
            "Transferrin": 211.70,
        }
        for name, expected_val in expected_iron.items():
            r = self.results_by_raw.get(name)
            self.assertIsNotNone(r, f"Iron marker '{name}' missing from extracted results.")
            self.assertAlmostEqual(r.result.numeric, expected_val, places=2)

    def test_all_expected_thyroid_and_vitamins_values(self):
        """Verify Thyroid, B12, and D values matching prompt expectations."""
        expected_other = {
            "Vitamin B-12 (Methylcobalamin)": 174.00,
            "Vitamin D": 14.86,
            "Triiodothyronine (T3)": 1.02,
            "Thyroxine (T4)": 9.63,
            "Thyroid Stimulating Hormone": 3.91,
            "Erythrocyte Sedimentation Rate (ESR)": 10.0,
            "C-REACTIVE PROTEIN (CRP)": 0.1,
        }
        for name, expected_val in expected_other.items():
            r = self.results_by_raw.get(name)
            self.assertIsNotNone(r, f"Marker '{name}' missing from extracted results.")
            self.assertAlmostEqual(r.result.numeric, expected_val, places=2)

    # -------------------------------------------------------------
    # 7. Post-Freeze Reference Rendering & Categorical Preservation
    # -------------------------------------------------------------
    def test_vitamin_d_preserves_all_four_categories_and_no_manufactured_range(self):
        """
        Vitamin D has 4 source categories:
        <20 Deficiency, 20-30 Insufficiency, 30-100 Sufficient, >100 Toxicity.
        Must NOT manufacture a 30-100 interval as the complete report reference.
        """
        vit_d = next((r for r in self.results if r.name.raw == "Vitamin D"), None)
        self.assertIsNotNone(vit_d, "Vitamin D is missing.")
        self.assertIsNone(vit_d.reference.low, "Vitamin D reference.low must be None for categorical cutoffs.")
        self.assertIsNone(vit_d.reference.high, "Vitamin D reference.high must be None for categorical cutoffs.")
        self.assertEqual(len(vit_d.reference.categories), 4, "Vitamin D must preserve all four categories.")
        cat_names = [c["name"] for c in vit_d.reference.categories]
        self.assertIn("Deficiency", cat_names)
        self.assertIn("Insufficiency", cat_names)
        self.assertIn("Sufficient", cat_names)
        self.assertIn("Toxicity", cat_names)
        self.assertEqual(vit_d.status, "LOW")

    def test_hdl_does_not_manufacture_interval_reference(self):
        """
        HDL report states 'Low < 40  High > 50'.
        Must NOT manufacture 40-50 as the reported reference interval.
        """
        hdl = next((r for r in self.results if r.name.raw == "HDL Cholesterol"), None)
        self.assertIsNotNone(hdl, "HDL Cholesterol is missing.")
        self.assertIsNone(hdl.reference.low, "HDL reference.low must be None (not manufactured 40).")
        self.assertIsNone(hdl.reference.high, "HDL reference.high must be None (not manufactured 50).")
        self.assertEqual(len(hdl.reference.categories), 2, "HDL must preserve Low and High cutoff categories.")
        cat_names = [c["name"] for c in hdl.reference.categories]
        self.assertIn("Low", cat_names)
        self.assertIn("High", cat_names)
        self.assertEqual(hdl.status, "WITHIN_RANGE")

    def test_hba1c_preserves_diabetes_category(self):
        """
        HbA1c categories: Normal <5.7, Prediabetes 5.7-6.4, Diabetes >=6.5.
        Must preserve Diabetes >=6.5 without line truncation.
        """
        hba1c = next((r for r in self.results if "HbA1c (Glycosylated Hemoglobin)" in r.name.raw), None)
        self.assertIsNotNone(hba1c, "HbA1c is missing.")
        self.assertIsNone(hba1c.reference.low)
        self.assertIsNone(hba1c.reference.high)
        cat_names = [c["name"] for c in hba1c.reference.categories]
        self.assertIn("Normal", cat_names)
        self.assertIn("Prediabetes", cat_names)
        self.assertIn("Diabetes", cat_names)
        diabetes_cat = next(c for c in hba1c.reference.categories if c["name"] == "Diabetes")
        self.assertEqual(diabetes_cat.get("low"), 6.5)

    def test_triglycerides_preserves_high_and_very_high_categories(self):
        """
        Triglycerides: Normal <150, Borderline High 150-199, High 200-499, Very High >500.
        Must preserve all 4 tiers including High and Very High without truncation.
        """
        tg = next((r for r in self.results if "Triglycerides" in r.name.raw), None)
        self.assertIsNotNone(tg, "Triglycerides is missing.")
        self.assertIsNone(tg.reference.low)
        self.assertIsNone(tg.reference.high)
        self.assertEqual(len(tg.reference.categories), 4)
        cat_names = [c["name"] for c in tg.reference.categories]
        self.assertIn("Normal", cat_names)
        self.assertIn("Borderline High", cat_names)
        self.assertIn("High", cat_names)
        self.assertIn("Very High", cat_names)
        high_cat = next(c for c in tg.reference.categories if c["name"] == "High")
        self.assertEqual(high_cat.get("low"), 200.0)
        self.assertEqual(high_cat.get("high"), 499.0)
        vhigh_cat = next(c for c in tg.reference.categories if c["name"] == "Very High")
        self.assertEqual(vhigh_cat.get("low"), 500.0)

    def test_ldl_preserves_all_five_categories(self):
        """
        LDL Cholesterol: <100 Normal, 100-129 Desirable, 130-159 Borderline High, 160-189 High, >190 Very High.
        Must preserve all 5 categories.
        """
        ldl = next((r for r in self.results if r.name.raw == "LDL Cholesterol"), None)
        self.assertIsNotNone(ldl, "LDL Cholesterol is missing.")
        self.assertIsNone(ldl.reference.low)
        self.assertIsNone(ldl.reference.high)
        self.assertEqual(len(ldl.reference.categories), 5)
        cat_names = [c["name"] for c in ldl.reference.categories]
        self.assertIn("Normal", cat_names)
        self.assertIn("Desirable", cat_names)
        self.assertIn("Borderline High", cat_names)
        self.assertIn("High", cat_names)
        self.assertIn("Very High", cat_names)

    def test_numeric_interval_tests_continue_working_properly(self):
        """Standard numeric intervals (e.g. Albumin, TSH) must retain exact numeric low/high."""
        alb = next((r for r in self.results if "Serum Albumin" in r.name.raw), None)
        self.assertIsNotNone(alb)
        self.assertEqual(alb.reference.low, 3.5)
        self.assertEqual(alb.reference.high, 5.3)

        tsh = next((r for r in self.results if "Thyroid Stimulating Hormone" in r.name.raw), None)
        self.assertIsNotNone(tsh)
        self.assertEqual(tsh.reference.low, 0.5)
        self.assertEqual(tsh.reference.high, 5.0)

    def test_unknown_tests_remain_unknown(self):
        """Unestablished/missing reference ranges (e.g. Urea / Creatinine Ratio) remain UNKNOWN."""
        u_cr = next((r for r in self.results if "Urea / Creatinine Ratio" in r.name.raw), None)
        self.assertIsNotNone(u_cr)
        self.assertEqual(u_cr.status, "UNKNOWN")

    def test_summary_counts_exact_reconciliation(self):
        """Summary counts must strictly reconcile to 70 / 62 / 3 / 4 / 1."""
        self.assertEqual(self.report.summary.total_tests, 70)
        self.assertEqual(self.report.summary.within_range, 62)
        self.assertEqual(self.report.summary.high, 3)
        self.assertEqual(self.report.summary.low, 4)
        self.assertEqual(self.report.summary.unknown, 1)
        self.assertEqual(self.report.summary.abnormal, 7)
        self.assertEqual(
            self.report.summary.within_range + self.report.summary.high + self.report.summary.low + self.report.summary.unknown,
            self.report.summary.total_tests
        )

    def test_report_date_deterministic_selection_policy(self):
        """
        Document policy: In multi-page reports with varying page timestamps,
        the report metadata extractor scans the document text stream in sequential order
        and deterministically binds report.dates.reported to the first encountered valid
        Report Date ('07-Jul-2026' from page 2).
        """
        self.assertEqual(self.report.report.dates.reported, "07-Jul-2026")


if __name__ == "__main__":
    unittest.main()
