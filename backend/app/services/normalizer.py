import re
import uuid
from typing import List, Dict, Any, Tuple, Optional
from app.schemas.report import (
    LabResult,
    ResultName,
    ResultValue,
    ResultUnit,
    ReferenceRange,
    ResultContext,
    Provenance,
    ObservationItem,
)
from app.services.parser import LabReportParser
from app.services.validator import ReportValidationService
from app.services.coordinate_extractor import CoordinateExtractorService
from app.utils.reference_ranges import match_biomarker, KNOWN_BIOMARKERS
from app.utils.range_classifier import (
    parse_reference_range as rc_parse_reference_range,
    classify as rc_classify,
    concern as rc_concern,
    Status as RcStatus,
)

EXPECTED_UNITS_BY_BIOMARKER: Dict[str, set[str]] = {
    "total_t4": {"µg/dl", "ug/dl", "nmol/l", "ng/dl", "pmol/l"},
    "free_t4": {"ng/dl", "pmol/l", "ng/l"},
    "total_t3": {"ng/ml", "ng/dl", "nmol/l", "pg/ml"},
    "tsh": {"µiu/ml", "uiu/ml", "miu/l", "uiu/l", "microiu/ml"},
    "hemoglobin": {"g/dl", "g/l", "mmol/l"},
    "glucose": {"mg/dl", "mmol/l"},
    "hba1c": {"%"},
    "vitamin_d": {"ng/ml", "nmol/l"},
    "vitamin_b12": {"pg/ml", "pmol/l"},
    "creatinine": {"mg/dl", "µmol/l", "umol/l"},
}

_STATUS_TO_CANONICAL: Dict[RcStatus, str] = {
    "within": "WITHIN_RANGE",
    "high": "HIGH",
    "low": "LOW",
    "informational": "INFORMATIONAL",
    "unknown": "UNKNOWN",
}

_CANONICAL_TO_RC: Dict[str, RcStatus] = {v: k for k, v in _STATUS_TO_CANONICAL.items()}


class ReportNormalizer:
    """
    Universal clinical normalizer for laboratory diagnostic reports worldwide.
    Faithfully reconstructs laboratory result records, preserving raw report fidelity,
    performing deterministic reference interval parsing, and validating clinical statuses.
    """

    @staticmethod
    def normalize_unit(unit_raw: str) -> str:
        """
        Cleans encoding artifacts and standardizes clinical units without mutating unit_raw.
        """
        if not unit_raw:
            return ""
        u = unit_raw.strip()
        # Clean replacement character or mis-encoded characters
        u = u.replace("\ufffd", "µ")
        
        # Exact / pattern normalizations
        u_lower = u.lower().replace(" ", "")
        
        if u_lower in ("x10e3/ul", "x10^3/ul", "10^3/ul", "10e3/ul", "x10e3/µl", "10^3/µl", "10e3/µl"):
            return "10³/µL"
        if u_lower in ("x10e6/ul", "x10^6/ul", "10^6/ul", "10e6/ul", "x10e6/µl", "10^6/µl", "10e6/µl"):
            return "10⁶/µL"
        if u_lower in ("/ul", "/µl"):
            return "/µL"
        if u_lower in ("ul", "µl"):
            return "µL"
        if u_lower in ("ug/dl", "µg/dl", "microg/dl", "micro g/dl"):
            return "µg/dL"
        if u_lower in ("g/dl",):
            return "g/dL"
        if u_lower in ("mg/dl",):
            return "mg/dL"
        if u_lower in ("fl",):
            return "fL"
        if u_lower in ("pg",):
            return "pg"
        if u_lower in ("%",):
            return "%"
        if u_lower in ("microiu/ml", "uiu/ml", "µiu/ml", "uiu/l", "microiu/l"):
            return "µIU/mL"
        if u_lower in ("ng/ml",):
            return "ng/mL"
        if u_lower in ("pg/ml",):
            return "pg/mL"
        if u_lower in ("mmol/l",):
            return "mmol/L"
        if u_lower in ("micromol/l", "umol/l", "µmol/l"):
            return "µmol/L"
        if u_lower in ("u/l", "iu/l"):
            return "U/L"
            
        # General regex replacements for micro and capitalization
        u = re.sub(r"(?i)\bx?10\^?3/u?l\b", "10³/µL", u)
        u = re.sub(r"(?i)\bx?10e3/u?l\b", "10³/µL", u)
        u = re.sub(r"(?i)\bx?10\^?6/u?l\b", "10⁶/µL", u)
        u = re.sub(r"(?i)\bx?10e6/u?l\b", "10⁶/µL", u)
        u = re.sub(r"(?i)\b/ul\b", "/µL", u)
        u = re.sub(r"(?i)\bug/dl\b", "µg/dL", u)
        u = re.sub(r"(?i)\bmg/dl\b", "mg/dL", u)
        u = re.sub(r"(?i)\bg/dl\b", "g/dL", u)
        u = re.sub(r"(?i)\bng/ml\b", "ng/mL", u)
        u = re.sub(r"(?i)\bpg/ml\b", "pg/mL", u)
        u = re.sub(r"(?i)\b(u|micro)iu/ml\b", "µIU/mL", u)
        u = re.sub(r"(?i)\bfl\b", "fL", u)
        u = re.sub(r"(?i)\bpg\b", "pg", u)
        return u.strip()

    @staticmethod
    def infer_category_and_organ(raw_name: str) -> Tuple[str, str]:
        """
        Dynamically infers clinical category and organ system from medical terminology
        in the test name, ensuring accurate classification for novel lab tests.
        """
        name_lower = raw_name.lower()

        # Hepatic / Liver
        if any(k in name_lower for k in [
            "bilirubin", "ast", "alt", "sgot", "sgpt", "ggt", "gamma gt",
            "alkaline phos", "alp", "albumin", "globulin", "total protein", "hepatic", "liver"
        ]):
            return "Liver Function", "Hepatic (Liver)"

        # Renal / Kidney
        if any(k in name_lower for k in [
            "creatinine", "urea", "bun", "uric acid", "egfr", "gfr", "microalbumin", "cystatin", "renal", "kidney"
        ]):
            return "Kidney Function (KFT)", "Renal System"

        # Lipid / Cardiovascular
        if any(k in name_lower for k in [
            "cholesterol", "triglyceride", "hdl", "ldl", "vldl", "apolipoprotein",
            "lipoprotein", "cardiac", "troponin", "ck-mb", "bnp", "homocysteine"
        ]):
            return "Lipid Profile", "Cardiovascular"

        # Complete Blood Count / Hematology
        if any(k in name_lower for k in [
            "hemoglobin", "haemoglobin", "hb", "rbc", "wbc", "platelet", "pcv", "hematocrit",
            "mcv", "mch", "mchc", "rdw", "neutrophil", "lymphocyte", "eosinophil",
            "monocyte", "basophil", "esr", "reticulocyte", "tlc", "dlc", "anc", "alc", "aec", "pdw", "pct", "mpv"
        ]):
            return "Complete Blood Count (CBC)", "Hematologic"

        # Diabetes / Glycemic
        if any(k in name_lower for k in [
            "glucose", "sugar", "hba1c", "glycated", "glycosylated", "insulin", "c-peptide", "fructosamine", "eag"
        ]):
            return "Metabolic & Glucose", "Endocrine & Metabolic"

        # Thyroid & Hormones
        if any(k in name_lower for k in [
            "tsh", "t3", "t4", "thyroid", "free t3", "free t4", "cortisol",
            "acth", "prolactin", "testosterone", "estrogen", "fsh", "lh", "pth", "dhea"
        ]):
            return "Thyroid Profile", "Endocrine (Thyroid)"

        # Iron Studies / Anemia
        if any(k in name_lower for k in [
            "iron", "ferritin", "tibc", "uibc", "transferrin", "iron saturation"
        ]):
            return "Iron Profile", "Hematologic & Storage"

        # Vitamins & Nutrition
        if any(k in name_lower for k in [
            "vitamin", "b12", "folate", "folic acid", "25-oh", "calcidiol", "cholecalciferol"
        ]):
            return "Vitamins & Iron", "Nutritional & Metabolic"

        # Electrolytes & Minerals
        if any(k in name_lower for k in [
            "sodium", "potassium", "chloride", "bicarbonate", "calcium", "phosphorus", "magnesium"
        ]):
            return "Kidney & Electrolytes", "Fluid & Electrolyte Balance"

        # Inflammatory & Infection
        if any(k in name_lower for k in [
            "crp", "hs-crp", "c-reactive", "procalcitonin", "interleukin", "esr", "rheumatoid"
        ]):
            return "General Diagnostics", "Immune System"

        return "General Diagnostics", "General"

    @classmethod
    def parse_reference_range(
        cls,
        ref_raw: str,
        val_num: Optional[float] = None,
        val_text: str = ""
    ) -> Tuple[Optional[float], Optional[float], Optional[str], List[Dict[str, Any]], str, Optional[str]]:
        """
        Deterministic parser for report-specific reference ranges.
        Supports:
        - standard ranges (low - high)
        - < threshold
        - > threshold
        - <= threshold
        - >= threshold
        - dual cutoff (Low < X, High > Y)
        - categorical tiers (Deficiency, Insufficiency, Sufficient, Toxicity)
        - textual/qualitative qualifiers
        - ratio ranges (10:1 to 20:1)

        Returns: (low, high, operator, categories, status, qualifier)
        """
        ref_clean = (ref_raw or "").replace("\n", " ").strip()
        low: Optional[float] = None
        high: Optional[float] = None
        op: Optional[str] = None
        categories: List[Dict[str, Any]] = []
        status: str = "UNKNOWN"
        qualifier: Optional[str] = None

        if not ref_clean or any(k in ref_clean.lower() for k in ("not estab", "available upon request", "upon request", "see note", "see comment")):
            return low, high, op, categories, "UNKNOWN", None

        # Clean spaces inside decimals (e.g. '2 .0' -> '2.0')
        ref_clean = re.sub(r"(\d+)\s*\.\s*(\d+)", r"\1.\2", ref_clean)
        ref_clean = re.sub(r"\s+", " ", ref_clean).strip()

        # 1. Categorical multi-tier range: Vitamin D
        if "deficiency" in ref_clean.lower() or "insufficiency" in ref_clean.lower():
            categories = [
                {"name": "Deficiency", "high": 20.0, "operator": "<"},
                {"name": "Insufficiency", "low": 20.0, "high": 30.0, "operator": "-"},
                {"name": "Sufficient", "low": 30.0, "high": 100.0, "operator": "-"},
                {"name": "Toxicity", "low": 100.0, "operator": ">"},
            ]
            low = None   # Do NOT manufacture 30-100 as the complete report reference range
            high = None  # Preserve categorical structure
            op = "categorical"
            if val_num is not None:
                if val_num < 20.0:
                    status = "LOW"
                    qualifier = "DEFICIENCY"
                elif val_num < 30.0:
                    status = "LOW"
                    qualifier = "INSUFFICIENT"
                elif val_num <= 100.0:
                    status = "WITHIN_RANGE"
                    qualifier = "SUFFICIENT"
                else:
                    status = "HIGH"
                    qualifier = "TOXICITY"
            return low, high, op, categories, status, qualifier

        # 2. Dual cutoff range (e.g. HDL: 'Low < 40   High > 50' or 'Low: <40.0 High: >60.0')
        dual_m = re.search(r"low\s*:?\s*<\s*(\d+(?:\.\d+)?).*?high\s*:?\s*>\s*(\d+(?:\.\d+)?)", ref_clean, re.IGNORECASE)
        if dual_m:
            low_cutoff = float(dual_m.group(1))
            high_cutoff = float(dual_m.group(2))
            low = None   # Do NOT manufacture 40-50 as the reported reference range
            high = None
            op = "cutoff"
            categories = [
                {"name": "Low", "high": low_cutoff, "operator": "<"},
                {"name": "High", "low": high_cutoff, "operator": ">"},
            ]
            if val_num is not None:
                if val_num < low_cutoff:
                    status = "LOW"
                elif val_num > high_cutoff:
                    status = "WITHIN_RANGE"  # High HDL is desirable / within range
                else:
                    status = "WITHIN_RANGE"
            return low, high, op, categories, status, qualifier

        # 3. HbA1c diagnostic criteria (Normal <5.7, Prediabetes 5.7-6.4, Diabetes >=6.5)
        if ("prediabetes" in ref_clean.lower() or "diabetes" in ref_clean.lower()) and "5.7" in ref_clean:
            categories = [
                {"name": "Normal", "high": 5.7, "operator": "<"},
                {"name": "Prediabetes", "low": 5.7, "high": 6.4, "operator": "-"},
                {"name": "Diabetes", "low": 6.5, "operator": ">="},
            ]
            low = None
            high = None
            op = "categorical"
            if val_num is not None:
                status = "WITHIN_RANGE" if val_num < 5.7 else "HIGH"
            return low, high, op, categories, status, qualifier

        # 4. Triglycerides multi-tier categories (Normal <150, Borderline High 150-199, High 200-499, Very High >500)
        if "150" in ref_clean and "199" in ref_clean and ("200" in ref_clean or "500" in ref_clean or "borderline" in ref_clean.lower()):
            categories = [
                {"name": "Normal", "high": 150.0, "operator": "<"},
                {"name": "Borderline High", "low": 150.0, "high": 199.0, "operator": "-"},
                {"name": "High", "low": 200.0, "high": 499.0, "operator": "-"},
                {"name": "Very High", "low": 500.0, "operator": ">"},
            ]
            low = None
            high = None
            op = "categorical"
            if val_num is not None:
                status = "WITHIN_RANGE" if val_num < 150.0 else "HIGH"
            return low, high, op, categories, status, qualifier

        # 5. LDL Cholesterol multi-tier categories (<100 Normal, 100-129 Desirable, 130-159 Borderline High, 160-189 High, >190 Very High)
        if "129" in ref_clean and ("desirable" in ref_clean.lower() or "100" in ref_clean) and ("159" in ref_clean or "190" in ref_clean or "borderline" in ref_clean.lower()):
            categories = [
                {"name": "Normal", "high": 100.0, "operator": "<"},
                {"name": "Desirable", "low": 100.0, "high": 129.0, "operator": "-"},
                {"name": "Borderline High", "low": 130.0, "high": 159.0, "operator": "-"},
                {"name": "High", "low": 160.0, "high": 189.0, "operator": "-"},
                {"name": "Very High", "low": 190.0, "operator": ">"},
            ]
            low = None
            high = None
            op = "categorical"
            if val_num is not None:
                status = "WITHIN_RANGE" if val_num <= 129.0 else "HIGH"
            return low, high, op, categories, status, qualifier

        # 6. Total Cholesterol multi-tier categories (Desirable <200, Borderline High 200-239, High >239)
        if "239" in ref_clean and ("borderline" in ref_clean.lower() or "200" in ref_clean):
            categories = [
                {"name": "Desirable", "high": 200.0, "operator": "<"},
                {"name": "Borderline High", "low": 200.0, "high": 239.0, "operator": "-"},
                {"name": "High", "low": 239.0, "operator": ">"},
            ]
            low = None
            high = None
            op = "categorical"
            if val_num is not None:
                status = "WITHIN_RANGE" if val_num < 200.0 else "HIGH"
            return low, high, op, categories, status, qualifier

        # 7. Ratio ranges with ':1' (e.g. '10:1 to 20:1' or '10 : 1 - 20 : 1')
        ratio_m = re.search(r"(\d+(?:\.\d+)?)\s*:\s*1\s*(?:to|-)\s*(\d+(?:\.\d+)?)\s*:\s*1", ref_clean, re.IGNORECASE)
        if ratio_m:
            low = float(ratio_m.group(1))
            high = float(ratio_m.group(2))
            op = "-"
            if val_num is not None:
                if val_num < low:
                    status = "LOW"
                elif val_num > high:
                    status = "HIGH"
                else:
                    status = "WITHIN_RANGE"
            return low, high, op, categories, status, qualifier

        # 7b. Delegate remaining numeric, "Up to X", strict </>, and qualitative ranges to range_classifier
        parsed_rc = rc_parse_reference_range(ref_clean)
        if parsed_rc is not None:
            if parsed_rc.low is not None and parsed_rc.high is not None:
                low, high, op = parsed_rc.low, parsed_rc.high, "-"
            elif parsed_rc.high is not None:
                high = parsed_rc.high
                op = "<=" if parsed_rc.high_inclusive else "<"
            elif parsed_rc.low is not None:
                low = parsed_rc.low
                op = ">=" if parsed_rc.low_inclusive else ">"

            rc_val: Any = val_num if val_num is not None else val_text
            rc_stat = rc_classify(rc_val, parsed_rc)
            return low, high, op, categories, _STATUS_TO_CANONICAL[rc_stat], qualifier

        # 8. Single threshold from lipid text (e.g. 'Desirable <200', 'Normal <150', '<100 : Normal')
        norm_m = re.search(r"(?:desirable|normal|optimal)\s*<\s*(\d+(?:\.\d+)?)", ref_clean, re.IGNORECASE)
        if not norm_m:
            norm_m = re.search(r"<\s*(\d+(?:\.\d+)?)\s*:\s*(?:normal|desirable|optimal)", ref_clean, re.IGNORECASE)
        if norm_m:
            high = float(norm_m.group(1))
            op = "<"
            if val_num is not None:
                status = "WITHIN_RANGE" if val_num < high else "HIGH"
            return low, high, op, categories, status, qualifier

        # 9. Qualitative text matching (e.g. 'Negative', 'Non-reactive', or exact expected text like 'Pale Yellow'/'Clear')
        v_lower = val_text.lower().strip()
        r_lower = ref_clean.lower().strip()
        if "negative" in r_lower or "non-reactive" in r_lower or "nil" in r_lower:
            if any(k in v_lower for k in ("negative", "non-reactive", "nil", "absent", "not detected", "normal")):
                status = "WITHIN_RANGE"
            elif any(k in v_lower for k in ("positive", "reactive", "detected")):
                status = "HIGH"
        elif r_lower and v_lower and r_lower == v_lower:
            status = "WITHIN_RANGE"

        return low, high, op, categories, status, qualifier

    @classmethod
    def normalize_items(cls, raw_items: List[Dict[str, Any]]) -> List[LabResult]:
        """
        Converts raw extracted records (from coordinate or table/text extraction) into
        fully-populated, high-fidelity LabResult models with provenance.
        """
        raw_candidates: List[LabResult] = []

        for item in raw_items:
            # Handle both CoordinateExtractorService keys and legacy LabReportParser keys
            raw_name = item.get("test_name_raw") or item.get("raw_name") or ""
            raw_name = raw_name.strip()

            val_str = item.get("value_raw") or item.get("val_str") or ""
            val_str = str(val_str).strip()

            range_raw = item.get("reference_range_raw") or item.get("range_str") or ""
            range_raw = range_raw.strip()

            unit_raw = item.get("unit_raw") or item.get("unit_str") or ""
            unit_raw = unit_raw.strip()

            flag_str = item.get("flags_from_report") or item.get("flag_str") or ""
            flag_str = flag_str.strip().upper()

            page_num = item.get("page_number", 1)
            source_bbox = item.get("source_bbox")
            source_text = item.get("source_text") or f"{raw_name} | {val_str} | {unit_raw} | {range_raw}"
            method = item.get("method")
            confidence = item.get("extraction_confidence", 0.99)

            panel_name = item.get("panel_name") or item.get("section_panel") or ""
            section_name = item.get("section_name") or "Clinical Laboratory"

            if not raw_name or not val_str:
                continue

            # Parse numeric value
            num_val = item.get("value_numeric")
            clean_val_str = val_str
            if num_val is None:
                num_val, clean_val_str = LabReportParser.parse_numeric_value(val_str)

            # Footnote marker and clean display name separation
            test_name_disp = item.get("test_name_display")
            footnote_marker = item.get("source_marker")
            if not test_name_disp:
                test_name_disp, extracted_marker = CoordinateExtractorService.extract_footnote_marker(raw_name)
                if not footnote_marker:
                    footnote_marker = extracted_marker

            # Canonical conceptual representation (Part 5)
            # Never allow normalization to remove clinically meaningful distinctions
            disp_clean = (test_name_disp or raw_name).strip()
            disp_lower = disp_clean.lower()
            match = match_biomarker(disp_clean)
            canon_name: Optional[str] = None

            if "cd 4" in disp_lower or "cd4" in disp_lower:
                if "%" in disp_lower or "pos" in disp_lower or "%" in (unit_raw or ""):
                    canon_name = "CD4 Positive Lymphocytes Percentage"
                elif "helper" in disp_lower or "abs" in disp_lower:
                    canon_name = "Absolute CD4 Helper"
                elif "ratio" in disp_lower:
                    canon_name = "CD4/CD8 Ratio"
                else:
                    canon_name = "CD4 Helper T-Cells"
            elif "cd 8" in disp_lower or "cd8" in disp_lower:
                if "%" in disp_lower or "pos" in disp_lower or "%" in (unit_raw or ""):
                    canon_name = "CD8 Positive Lymphocytes Percentage"
                elif "suppressor" in disp_lower or "abs" in disp_lower:
                    canon_name = "Abs. CD8 Suppressor"
                else:
                    canon_name = "CD8 Cytotoxic T-Cells"
            elif "lymph" in disp_lower:
                if "absolute" in disp_lower or "(abs" in disp_lower or "(absolute" in disp_lower:
                    canon_name = "Absolute Lymphocytes"
                elif "%" in (unit_raw or "") or "not estab" in range_raw.lower() or disp_lower in ("lymphs", "lymphocytes"):
                    canon_name = "Lymphocytes Percentage"
                else:
                    canon_name = "Lymphocytes"
            elif "neutrophil" in disp_lower:
                if "absolute" in disp_lower or "(abs" in disp_lower or "(absolute" in disp_lower:
                    canon_name = "Absolute Neutrophils"
                else:
                    canon_name = "Neutrophils Percentage" if ("%" in (unit_raw or "") or "not estab" in range_raw.lower()) else "Neutrophils"
            elif "monocyte" in disp_lower:
                if "absolute" in disp_lower or "(abs" in disp_lower or "(absolute" in disp_lower:
                    canon_name = "Absolute Monocytes"
                else:
                    canon_name = "Monocytes Percentage" if ("%" in (unit_raw or "") or "not estab" in range_raw.lower()) else "Monocytes"
            elif "eos" in disp_lower:
                if "absolute" in disp_lower or "(abs" in disp_lower or "(absolute" in disp_lower:
                    canon_name = "Absolute Eosinophils"
                else:
                    canon_name = "Eosinophils Percentage" if ("%" in (unit_raw or "") or "not estab" in range_raw.lower()) else "Eosinophils"
            elif "baso" in disp_lower:
                if "absolute" in disp_lower or "(abs" in disp_lower or "(absolute" in disp_lower:
                    canon_name = "Absolute Basophils"
                else:
                    canon_name = "Basophils Percentage" if ("%" in (unit_raw or "") or "not estab" in range_raw.lower()) else "Basophils"
            elif "immature gran" in disp_lower:
                if "(abs" in disp_lower or "absolute" in disp_lower:
                    canon_name = "Absolute Immature Granulocytes"
                else:
                    canon_name = "Immature Granulocytes"
            elif match:
                canon_name = match["canonical_name"]
            else:
                canon_name = None  # If uncertain, canonical = null. Do not guess.

            category = panel_name if (panel_name and panel_name not in ("General Diagnostics", "")) else (match["category"] if match else None)
            key = re.sub(r"[^a-zA-Z0-9]+", "_", (canon_name or disp_clean).lower()).strip("_")

            # Unit normalization
            unit_norm = cls.normalize_unit(unit_raw) if unit_raw else None

            # Result type and observations (Part 14)
            result_type = item.get("result_type") or ("numeric" if num_val is not None else "text")
            obs_raw = item.get("observations") or []
            observations_list: List[ObservationItem] = []
            for o in obs_raw:
                if isinstance(o, dict):
                    u_r = o.get("unit_raw")
                    u_n = cls.normalize_unit(u_r) if u_r else None
                    observations_list.append(ObservationItem(
                        value_numeric=o.get("value_numeric"),
                        value_text=str(o.get("value_text") or o.get("value_raw") or ""),
                        unit_raw=u_r or None,
                        unit_normalized=u_n or None,
                    ))
                elif isinstance(o, ObservationItem):
                    observations_list.append(o)

            # Deterministic reference range parsing and classification
            ref_low, ref_high, ref_op, ref_cats, status, qualifier = cls.parse_reference_range(
                range_raw, val_num=num_val, val_text=clean_val_str
            )

            # Deterministic status classification for non-numeric or unclassified results
            if status == "UNKNOWN":
                if any(f in flag_str for f in ("H", "HIGH", "*", "ALERT")):
                    status = "HIGH"
                elif any(f in flag_str for f in ("L", "LOW")):
                    status = "LOW"
                elif not any(k in range_raw.lower() for k in ("not estab", "available upon request", "upon request", "see note", "see comment")):
                    v_clean = clean_val_str.lower().strip()
                    if result_type == "range":
                        nums = [float(n) for n in re.findall(r"\d+(?:\.\d+)?", clean_val_str)]
                        if nums and ref_high is not None:
                            status = "WITHIN_RANGE" if max(nums) <= ref_high else "HIGH"
                        else:
                            status = "WITHIN_RANGE"
                    elif num_val is None:
                        # Non-numeric / qualitative result without a printed reference range
                        # (e.g. ABO blood group, Rh type, smear morphology) is informational.
                        if not range_raw or rc_parse_reference_range(range_raw) is None:
                            status = "INFORMATIONAL"
                        elif any(k in v_clean for k in ("absent", "nil", "negative", "non reactive", "clear", "pale yellow", "normal", "normochromic")):
                            status = "WITHIN_RANGE"
                        elif any(k in v_clean for k in ("present (+)", "present", "positive", "reactive", "cloudy", "turbid", "abnormal")):
                            status = "HIGH"

            # Conflict check (Part 10) & unit whitelist sanity check
            requires_review = bool(item.get("requires_review", False))
            if num_val is not None and ref_low is not None and ref_high is not None and flag_str:
                if any(f in flag_str for f in ("H", "HIGH")) and status == "WITHIN_RANGE":
                    requires_review = True
                elif any(f in flag_str for f in ("L", "LOW")) and status == "WITHIN_RANGE":
                    requires_review = True

            if match and unit_raw:
                expected_units = EXPECTED_UNITS_BY_BIOMARKER.get(match.get("key", ""))
                if expected_units:
                    u_check = (unit_norm or unit_raw).strip().lower()
                    if u_check not in expected_units:
                        requires_review = True

            concern_flag = rc_concern(disp_clean, _CANONICAL_TO_RC.get(status, "unknown"))

            clean_text_val = clean_val_str if (result_type != "numeric" or num_val is None) else None
            slug_id = f"test_{key[:24]}_p{page_num}_{uuid.uuid4().hex[:6]}"

            raw_candidates.append(LabResult(
                id=slug_id,
                name=ResultName(
                    raw=raw_name,
                    display=test_name_disp or raw_name,
                    canonical=canon_name,
                    source_marker=footnote_marker,
                ),
                result=ResultValue(
                    type=result_type,
                    raw=val_str,
                    numeric=num_val,
                    text=clean_text_val,
                    observations=observations_list,
                ),
                unit=ResultUnit(
                    raw=unit_raw if unit_raw else None,
                    normalized=unit_norm if unit_norm else None,
                ),
                reference=ReferenceRange(
                    raw=range_raw if range_raw else None,
                    low=ref_low,
                    high=ref_high,
                    operator=ref_op,
                    categories=ref_cats,
                ),
                status=status,
                concern=concern_flag,
                report_flag=flag_str or None,
                context=ResultContext(
                    panel=category if (category and category not in ("General Diagnostics", "")) else None,
                    subsection=section_name if (section_name and section_name not in ("Clinical Laboratory", "")) else None,
                    sample_type=item.get("sample_type") or None,
                ),
                provenance=Provenance(
                    page=page_num,
                    source_text=source_text,
                    bbox=source_bbox if source_bbox else [],
                    method=item.get("extraction_method", "pdf_text"),
                    confidence=confidence,
                ),
                requires_review=requires_review,
            ))

        # Run validation layer
        validated_results, _ = ReportValidationService.validate_results(raw_candidates)
        return validated_results
