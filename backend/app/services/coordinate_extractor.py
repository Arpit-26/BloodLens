import re
import io
import logging
from typing import List, Dict, Any, Optional, Tuple
import pymupdf

logger = logging.getLogger(__name__)

# Standard narrative / commentary sections and signatures that mark the end of tabular test results on a page
COMMENT_BOUNDARY_HEADERS = [
    "interpretation",
    "additional information",
    "important note",
    "clinical comments",
    "clinical comment",
    "comment:",
    "comments:",
    "significance of the test",
    "summary and explanation",
    "diagnostic criteria as per",
    "reference group",
    "factors increasing esr",
    "factors decreasing esr",
    "decreased levels",
    "increased levels",
    "end of report",
    "dr.",
    "dr ",
    "md path",
    "m.d. pathology",
    "pathologist",
    "consultant",
    "this is an electronically authenticated report",
    "note:",
    "disclaimer",
    "icon legend",
    "performing labs",
    "critical or alert",
    "out of reference range",
    "the previous result is listed",
    "results from certain tests are excluded",
]

# Analytical methodologies and instruments that should be associated with the active test rather than extracted as new tests
KNOWN_METHODS = [
    "colorimetric", "electrical impedance", "calculated", "derived",
    "sf cube cell analysis", "microscopic", "capillary photometry",
    "chemiluminescence", "god-pod", "copper tartrate", "pyridyl azo dye",
    "double indicator", "polyelectrolyte based reaction", "protein error of indicators",
    "diazo reaction", "modified ehrlich reaction", "nitroprusside", "nitrite reaction",
    "hexokinase", "pvs-pegme", "hplc", "clia", "eia", "elisa", "immunoturbidimetric",
    "creatinine amidohydrolase", "flame photometry", "ise", "modified westergren method",
    "eclia", "ferrozine"
]

# Standard clinical panels for normalization and departmental mapping
PANEL_KEYWORDS = {
    "CBC": ["CBC", "COMPLETE BLOOD COUNT", "HEMOGRAM", "HAEMATOLOGY", "HEMATOLOGY"],
    "HbA1c": ["GLYCOSYLATED HEMOGLOBIN", "HBA1C", "GLYCATED HEMOGLOBIN"],
    "ESR": ["ERYTHROCYTE SEDIMENTATION RATE", "ESR"],
    "CRP": ["CREACTIVE PROTEIN", "C-REACTIVE PROTEIN", "CRP"],
    "KFT": ["KIDNEY FUNCTION TEST", "KFT", "RENAL FUNCTION", "RFT"],
    "LFT": ["LIVER FUNCTION TEST", "LFT", "HEPATIC PROFILE", "ADVANCE LFT"],
    "Lipid Profile": ["LIPID PROFILE", "LIPID PANEL", "CHOLESTEROL PROFILE"],
    "Iron Profile": ["IRON PROFILE", "IRON STUDIES", "ANEMIA PROFILE"],
    "Vitamin B12": ["VITAMIN B12", "VITAMIN B-12", "CYANOCOBALAMIN"],
    "Vitamin D": ["VITAMIN D", "25-OH VITAMIN D", "CHOLECALCIFEROL"],
    "Thyroid Profile": ["THYROID PROFILE", "TFT", "THYROID PANEL", "T3, T4 & TSH"],
    "HB Electrophoresis": ["HB ELECTROPHORESIS", "ELECTROPHORESIS BY HPLC"],
    "Serology": ["SEROLOGY", "HIV", "HBSAG"],
    "Biochemistry": ["BIOCHEMISTRY", "CLINICAL BIOCHEMISTRY"],
}


class CoordinateExtractorService:
    """
    General-purpose, coordinate-aware PDF layout reconstruction and laboratory report extraction engine.
    
    Reconstructs spatial layout dynamically across diverse hospital and laboratory report formats:
    - Automatically discovers column tracks per page from table header spans.
    - Dynamically isolates bottom boundaries before clinical interpretations, doctor credentials, and footers.
    - Captures multi-column dual observations (e.g., differential counts with % and absolute counts) without data loss.
    - Distinguishes non-numeric result types (numeric, text, categorical, qualitative, semi-quantitative, ratio, range, multi-value).
    - Preserves full provenance (page number, bounding box, raw source text) and raw report reference ranges.
    - Supports native OCR fallback when a document or page contains no extractable text stream.
    """

    @staticmethod
    def clean_text(s: str) -> str:
        if not s:
            return ""
        s = s.replace("\u200b", "").replace("\xa0", " ").replace("\ufffd", " ")
        s = s.replace("\u2013", "-").replace("\u2014", "-")
        return re.sub(r"\s+", " ", s).strip()

    @staticmethod
    def extract_footnote_marker(text: str) -> Tuple[str, Optional[str]]:
        """
        Separates performing lab footnote / source markers (e.g. '01', '02', '1', '2')
        from test names while preserving the clean test name for display.
        Examples:
        - 'WBC 02' -> ('WBC', '02')
        - 'WBC02' -> ('WBC', '02')
        - '% CD 4 Pos. Lymph. 01' -> ('% CD 4 Pos. Lymph.', '01')
        - 'Neutrophils (Absolute) 02' -> ('Neutrophils (Absolute)', '02')
        """
        if not text:
            return "", None
        clean = text.strip()
        m = re.search(r"^(.*?)(?:\s+(0[1-9]|\d{1,2}))\s*$", clean)
        if m:
            base = m.group(1).strip()
            marker = m.group(2).strip()
            if base and not base.isdigit() and base.lower() not in ("vitamin b", "vitamin d", "hba"):
                return base, marker
        m2 = re.search(r"^([a-zA-Z\s\(\)\.\%\/\-]+?)(0[1-9])\s*$", clean)
        if m2:
            base = m2.group(1).strip()
            marker = m2.group(2).strip()
            if base and not base.isdigit() and base.lower() not in ("vitamin b", "vitamin d", "hba"):
                return base, marker
        return clean, None

    @classmethod
    def normalize_panel_name(cls, raw: str) -> Tuple[str, str]:
        """
        Maps a raw panel title to its normalized clinical category and department,
        while always preserving the raw panel name for complete auditability.
        """
        raw_upper = raw.upper()
        for norm_name, kws in PANEL_KEYWORDS.items():
            if any(kw in raw_upper for kw in kws):
                dept = "Hematology" if norm_name in ("CBC", "ESR", "HB Electrophoresis") else (
                    "Immunology" if norm_name in ("Vitamin B12", "Vitamin D", "Thyroid Profile") else (
                        "Microbiology" if norm_name == "Serology" else "Clinical Biochemistry"
                    )
                )
                return norm_name, dept
        return raw, "Clinical Laboratory"

    @classmethod
    def extract_rows_from_doc(cls, doc: pymupdf.Document) -> List[Dict[str, Any]]:
        all_results: List[Dict[str, Any]] = []
        prev_col_bounds: Optional[Tuple[float, float, float]] = None
        prev_panel_raw = "General Diagnostics"
        prev_panel_norm = "General Diagnostics"
        prev_section = "Clinical Laboratory"

        for p_idx in range(len(doc)):
            page_num = p_idx + 1
            page = doc[p_idx]
            d = page.get_text("dict")

            # 1. Collect all non-empty text spans with bboxes, filtering margin watermarks (x1 < 25)
            spans: List[Dict[str, Any]] = []
            for b in d.get("blocks", []):
                if b.get("type") == 0:
                    for l in b.get("lines", []):
                        for s in l["spans"]:
                            txt = cls.clean_text(s.get("text", ""))
                            if txt and s.get("bbox", [0, 0, 0, 0])[2] >= 25:
                                spans.append({
                                    "text": txt,
                                    "bbox": s["bbox"],
                                    "x0": s["bbox"][0],
                                    "y0": s["bbox"][1],
                                    "x1": s["bbox"][2],
                                    "y1": s["bbox"][3],
                                    "flags": s.get("flags", 0),
                                    "size": s.get("size", 10),
                                })

            # OCR Fallback: If page has 0 extractable text spans, invoke native OCR
            extraction_method = "pdf_text"
            if not spans:
                try:
                    ocr_tp = page.get_textpage_ocr(language='eng')
                    d_ocr = page.get_text("dict", textpage=ocr_tp)
                    for b in d_ocr.get("blocks", []):
                        if b.get("type") == 0:
                            for l in b.get("lines", []):
                                for s in l["spans"]:
                                    txt = cls.clean_text(s.get("text", ""))
                                    if txt and s.get("bbox", [0, 0, 0, 0])[2] >= 25:
                                        spans.append({
                                            "text": txt,
                                            "bbox": s["bbox"],
                                            "x0": s["bbox"][0],
                                            "y0": s["bbox"][1],
                                            "x1": s["bbox"][2],
                                            "y1": s["bbox"][3],
                                            "flags": s.get("flags", 0),
                                            "size": s.get("size", 10),
                                        })
                    if spans:
                        extraction_method = "OCR"
                except Exception as e:
                    logger.debug(f"OCR fallback on page {page_num} bypassed: {e}")

            if not spans:
                continue

            page_full_text = " ".join(s["text"] for s in spans)
            page_full_upper = page_full_text.upper()

            # Skip raw instrument chromatogram output dumps (e.g. Bio-Rad CDM System)
            if "bio-rad cdm system" in page_full_text.lower() and "patient data" in page_full_text.lower():
                continue

            # Extract sample_type if present in page header metadata
            sample_type = None
            for s in spans:
                if s["y0"] < 250:
                    t_l = s["text"].lower()
                    if any(t_l == st for st in ["serum", "edta blood", "fluoride plasma", "whole blood", "urine", "plasma"]):
                        sample_type = s["text"]
                        break

            # 2. Locate Table Header row on this page
            header_y: Optional[float] = None
            for s in spans:
                t_low = s["text"].lower()
                if len(t_low) <= 30 and any(t_low == h or t_low.startswith(h + " ") or t_low.startswith(h + " /") or t_low.startswith(h + "/") for h in ("test", "test name", "investigation", "parameter", "analyte")) and s["y0"] > 80:
                    header_y = s["y0"]
                    break

            # 3. Locate bottom boundary (narrative/comments/signatures)
            search_start_y = header_y + 10 if header_y is not None else 230.0
            cutoff_y = 720.0
            for s in spans:
                if s["y0"] > search_start_y:
                    t_low = s["text"].lower().strip()
                    if any(t_low.startswith(k) or k in t_low for k in COMMENT_BOUNDARY_HEADERS):
                        if s["y0"] < cutoff_y:
                            cutoff_y = s["y0"]

            # 4. Detect Panel / Section heading on this page
            current_panel_raw = prev_panel_raw
            current_panel_norm = prev_panel_norm
            current_section = prev_section

            panel_candidates = [
                s for s in spans if 200 <= s["y0"] < (header_y if header_y else 285) and s["x0"] < 400
            ]
            panel_candidates.sort(key=lambda s: s["y0"], reverse=True)
            for s in panel_candidates:
                cand_t = s["text"]
                cand_up = cand_t.upper()
                if len(cand_t) > 60 or "is a" in cand_t.lower() or cand_t.endswith(".") or cand_up.startswith("INSTRUMENT") or any(m in cand_t.lower() for m in KNOWN_METHODS):
                    continue
                if any(k in cand_up for k in [
                    "COUNT", "TEST", "PROFILE", "RATE", "PROTEIN", "LIVER", "KIDNEY",
                    "HEMOGLOBIN", "BIOCHEMISTRY", "SEROLOGY", "ELECTROPHORESIS", "IMMUNOLOGY",
                    "EXAMINATION", "GROUP", "STUDIES", "VITAMIN", "THYROID", "HBA1C", "ESR", "CRP"
                ]):
                    current_panel_raw = cand_t
                    norm, dept = cls.normalize_panel_name(cand_t)
                    current_panel_norm = norm
                    current_section = dept
                    break

            # Fallback panel checks from page text clusters & continuations
            if prev_panel_norm == "CBC" and any(k in page_full_upper for k in ["PLATELETCRIT", "PDW", "PCT"]):
                current_panel_raw, current_panel_norm, current_section = "CBC", "CBC", "Hematology"
            elif "ELECTROPHORESIS" in page_full_upper:
                current_panel_raw, current_panel_norm, current_section = "HB Electrophoresis", "HB Electrophoresis", "Hematology"
            elif "HIV" in page_full_upper and "HBSAG" in page_full_upper:
                current_panel_raw, current_panel_norm, current_section = "Serology", "Serology", "Microbiology"
            elif "PSA" in page_full_upper and "PROSTATE" in page_full_upper:
                current_panel_raw, current_panel_norm, current_section = "Prostate Studies", "Prostate Studies", "Clinical Biochemistry"
            elif "IGE" in page_full_upper and "CLIA" in page_full_upper:
                current_panel_raw, current_panel_norm, current_section = "Immunology", "Immunology", "Immunology"
            elif "VITAMIN D" in page_full_upper and ("25-OH" in page_full_upper or "25 - OH" in page_full_upper):
                current_panel_raw, current_panel_norm, current_section = "Vitamin D", "Vitamin D", "Immunology"
            elif "CHOLESTEROL" in page_full_upper and "TRIGLYCERIDES" in page_full_upper:
                current_panel_raw, current_panel_norm, current_section = "Lipid Profile", "Lipid Profile", "Clinical Biochemistry"
            elif "THYROID" in page_full_upper or ("T3" in page_full_upper and "TSH" in page_full_upper):
                current_panel_raw, current_panel_norm, current_section = "Thyroid Profile", "Thyroid Profile", "Immunology"
            elif "IRON" in page_full_upper and "FERRITIN" in page_full_upper:
                current_panel_raw, current_panel_norm, current_section = "Iron Profile", "Iron Profile", "Clinical Biochemistry"

            # 5. Determine column tracks dynamically
            col_test_max = 210.0
            col_res_max = 330.0
            col_unit_max = 400.0

            if header_y is not None:
                h_spans = [s for s in spans if abs(s["y0"] - header_y) <= 6.0]
                test_h = next((s for s in h_spans if any(k in s["text"].lower() for k in ["test", "investigation", "parameter"])), None)
                res_h = next((s for s in h_spans if any(k in s["text"].lower() for k in ["result", "value", "observed"])), None)
                unit_h = next((s for s in h_spans if any(k in s["text"].lower() for k in ["unit"])), None)
                ref_h = next((s for s in h_spans if any(k in s["text"].lower() for k in ["ref", "interval", "range", "standard"])), None)

                if test_h and res_h:
                    col_test_max = max((test_h["x1"] + res_h["x0"]) / 2.0, res_h["x0"] - 20.0)
                    if unit_h:
                        col_res_max = max((res_h["x1"] + unit_h["x0"]) / 2.0, unit_h["x0"] - 20.0)
                        if ref_h:
                            col_unit_max = max((unit_h["x1"] + ref_h["x0"]) / 2.0, ref_h["x0"] - 15.0)
                        else:
                            col_unit_max = unit_h["x1"] + 30.0
                    elif ref_h:
                        col_res_max = (res_h["x1"] + ref_h["x0"]) / 2.0
                        col_unit_max = col_res_max
                prev_col_bounds = (col_test_max, col_res_max, col_unit_max)
            elif prev_col_bounds:
                col_test_max, col_res_max, col_unit_max = prev_col_bounds

            # Check for multi-column differential count section on this page
            diff_count_y = None
            for s in spans:
                if "differential count" in s["text"].lower() and "absolute count" in page_full_text.lower():
                    diff_count_y = s["y0"]
                    break

            # 6. Filter spans inside the table body
            table_top_y = (header_y + 6.0) if header_y is not None else 230.0
            body_spans = [s for s in spans if table_top_y <= s["y0"] < cutoff_y]
            if not body_spans:
                prev_panel_raw = current_panel_raw
                prev_panel_norm = current_panel_norm
                prev_section = current_section
                continue

            # 7. Group spans into rows by Y-proximity
            body_spans.sort(key=lambda s: (s["y0"], s["x0"]))
            rows: List[Dict[str, Any]] = []
            for s in body_spans:
                matched_row = None
                for r in rows:
                    if abs(r["y0"] - s["y0"]) <= 4.0:
                        matched_row = r
                        break
                if matched_row:
                    matched_row["spans"].append(s)
                else:
                    rows.append({
                        "y0": s["y0"],
                        "y1": s["y1"],
                        "spans": [s]
                    })
            rows.sort(key=lambda r: r["y0"])

            # 8. Reconstruct test results from rows
            current_test: Optional[Dict[str, Any]] = None

            for r in rows:
                r_spans = sorted(r["spans"], key=lambda s: s["x0"])

                full_row_text = cls.clean_text(" ".join(s["text"] for s in r_spans))
                row_low = full_row_text.lower()

                # Split spans by column tracks
                name_parts = [s["text"] for s in r_spans if s["x0"] < col_test_max]
                res_parts = [s["text"] for s in r_spans if col_test_max <= s["x0"] < col_res_max]
                unit_parts = [s["text"] for s in r_spans if col_res_max <= s["x0"] < col_unit_max]
                ref_parts = [s["text"] for s in r_spans if s["x0"] >= col_unit_max]

                name_str = cls.clean_text(" ".join(name_parts))
                res_str = cls.clean_text(" ".join(res_parts))
                unit_str = cls.clean_text(" ".join(unit_parts))
                ref_str = cls.clean_text(" ".join(ref_parts))

                # Skip table header rows
                if any(k in name_str.lower() for k in ["test / analyte", "test name", "investigation", "parameter"]) and any(k in row_low for k in ["result", "unit", "interval", "ref"]):
                    continue

                # Discard narrative sentences or comments masquerading as tests
                if (len(name_str) > 60 and ("is a" in name_str.lower() or name_str.endswith("."))) or (len(full_row_text) > 80 and not res_str and not unit_str):
                    continue

                # Interpretation row following assay test (e.g. HIV/HBsAg Serology, Hb Electrophoresis)
                if name_str.lower() in ("interpretation", "reported interpretation") and res_str and current_test:
                    current_test["reported_interpretation"] = res_str
                    current_test["source_text"] += f" | Interpretation: {res_str}"
                    if current_test.get("observations"):
                        current_test["observations"].append({
                            "label": "Reported Interpretation",
                            "value_raw": res_str,
                            "value_text": res_str,
                            "unit_raw": "",
                            "reference_raw": ""
                        })
                    else:
                        current_test["observations"] = [
                            {
                                "label": "Assay Index",
                                "value_raw": current_test["value_raw"],
                                "value_numeric": current_test.get("value_numeric"),
                                "value_text": current_test.get("value_text"),
                                "unit_raw": current_test.get("unit_raw", ""),
                                "reference_raw": current_test.get("reference_range_raw", "")
                            },
                            {
                                "label": "Reported Interpretation",
                                "value_raw": res_str,
                                "value_text": res_str,
                                "unit_raw": "",
                                "reference_raw": ""
                            }
                        ]
                    continue

                # Skip standalone section headings (e.g. "CBC (COMPLETE BLOOD COUNT)", "LIVER FUNCTION TEST", etc.)
                if name_str and not res_str and not unit_str and not ref_str:
                    name_upper = name_str.upper()
                    if not any(m in name_str.lower() for m in KNOWN_METHODS) and any(k in name_upper for k in [
                        "COUNT", "TEST", "PROFILE", "RATE", "PROTEIN", "LIVER",
                        "KIDNEY", "HEMOGLOBIN", "PANEL", "IMMUNOLOGY", "BIOCHEMISTRY",
                        "EXAMINATION", "STUDIES", "VITAMIN", "THYROID", "HBA1C", "ESR", "CRP", "SEROLOGY",
                        "BLOOD GROUP"
                    ]) and not any(k in name_upper for k in ["VARIATION", "COFFICIENT", "RDW", "DEPROTEINIZATION"]):
                        if not any(name_str.lower().startswith(k) for k in COMMENT_BOUNDARY_HEADERS):
                            current_panel_raw = name_str
                            norm, dept = cls.normalize_panel_name(name_str)
                            current_panel_norm = norm
                            current_section = dept
                        continue

                # Centered sub-headers or reference interval continuation when name_str is empty
                if not name_str:
                    if res_str and any(k in res_str.upper() for k in ["BILIRUBIN", "ELECTROLYTES"]):
                        current_panel_raw = res_str
                        norm, dept = cls.normalize_panel_name(res_str)
                        current_panel_norm = norm
                        current_section = dept
                    elif not res_str and ref_str and current_test:
                        if not current_test.get("reference_range_raw"):
                            current_test["reference_range_raw"] = ref_str
                            current_test["reference_raw"] = ref_str
                        else:
                            current_test["reference_range_raw"] += f" \n {ref_str}"
                            current_test["reference_raw"] = current_test["reference_range_raw"]
                    continue

                # If no result value in this row: handle method, reference range, or test name continuation
                if not res_str:
                    ref_continuation_text = ref_str or name_str
                    if any(k in ref_continuation_text.lower() for k in [
                        "available upon request", "not estab", "not established",
                        "upon request", "as per aiims", "see note", "see comment", "high >", "low <"
                    ]):
                        if current_test:
                            if not current_test.get("reference_range_raw"):
                                current_test["reference_range_raw"] = ref_continuation_text
                                current_test["reference_raw"] = ref_continuation_text
                            else:
                                current_test["reference_range_raw"] += f" \n {ref_continuation_text}"
                                current_test["reference_raw"] = current_test["reference_range_raw"]
                        continue

                    min_x0 = min((s["x0"] for s in r_spans if s["x0"] < col_test_max), default=100)
                    if name_str:
                        if min_x0 >= 30 and current_test and not current_test.get("method"):
                            # Indented method row
                            current_test["method"] = name_str
                        elif min_x0 < 30 and current_test and not current_test.get("method"):
                            # Multi-line test name continuation (e.g. "Variation (RDW-CV)")
                            current_test["test_name_raw"] += f" {name_str}"
                            clean_disp, _ = cls.extract_footnote_marker(current_test["test_name_raw"])
                            current_test["test_name_display"] = clean_disp
                    if ref_str and current_test:
                        # Multi-line reference interval continuation (e.g. HDL "High > 50", Vitamin D tiers)
                        current_test["reference_range_raw"] += f" \n {ref_str}"
                        current_test["reference_raw"] = current_test["reference_range_raw"]
                    continue

                # Inline flag detection
                flag_str = ""
                flag_m = re.search(r"\b([HL\*]|HIGH|LOW)\b", res_str, re.IGNORECASE)
                if flag_m:
                    flag_str = flag_m.group(1).upper()
                    res_str = cls.clean_text(re.sub(r"\b([HL\*]|HIGH|LOW)\b", "", res_str, flags=re.IGNORECASE))

                # Check if this row is part of a multi-column differential count
                is_row_multi_column = (diff_count_y is not None and r["y0"] > diff_count_y and any(s["x0"] >= 340 for s in r_spans))
                abs_spans = [s for s in r_spans if s["x0"] >= 340]
                has_second_value = is_row_multi_column and any(re.match(r"^\d+$", s["text"].strip()) for s in abs_spans)

                observations = []
                num_m = re.search(r"[-+]?\d*\.?\d+", res_str)

                if has_second_value:
                    result_type = "multi_value"
                    val_num = float(num_m.group(0)) if num_m else None
                    abs_val_span = next((s for s in abs_spans if re.match(r"^\d+$", s["text"].strip())), None)
                    abs_val_str = abs_val_span["text"].strip() if abs_val_span else ""
                    abs_num = float(abs_val_str) if abs_val_str else None
                    abs_unit_span = next((s for s in abs_spans if "/" in s["text"] or "cmm" in s["text"]), None)
                    abs_ref_span = next((s for s in abs_spans if "-" in s["text"]), None)

                    diff_ref = ref_str
                    diff_unit = unit_str
                    if "%" in unit_str and "-" in unit_str:
                        parts = unit_str.split("%", 1)
                        diff_unit = "%"
                        diff_ref = parts[1].strip()

                    observations = [
                        {
                            "label": "Differential %",
                            "value_raw": res_str,
                            "value_numeric": val_num,
                            "value_text": res_str,
                            "unit_raw": diff_unit,
                            "reference_raw": diff_ref,
                        },
                        {
                            "label": "Absolute Count",
                            "value_raw": abs_val_str,
                            "value_numeric": abs_num,
                            "value_text": abs_val_str,
                            "unit_raw": abs_unit_span["text"].strip() if abs_unit_span else "/cmm",
                            "reference_raw": abs_ref_span["text"].strip() if abs_ref_span else "",
                        }
                    ]
                    unit_str = diff_unit
                    ref_str = diff_ref
                elif re.match(r"^\d+\s*-\s*\d+$", res_str):
                    result_type = "range"
                    val_num = None
                elif num_m and any(c.isdigit() for c in res_str) and not any(k in res_str.lower() for k in ["present", "absent", "reactive", "positive", "negative"]):
                    result_type = "numeric"
                    val_num = float(num_m.group(0))
                elif any(k in res_str.lower() for k in ["present (+)", "trace", "1+", "2+", "3+", "4+"]):
                    result_type = "semi_quantitative"
                    val_num = None
                elif any(k in res_str.lower() for k in ["absent", "present", "negative", "positive", "non reactive", "reactive", "nil"]):
                    result_type = "qualitative"
                    val_num = None
                elif res_str.strip('"').upper() in ("A", "B", "AB", "O", "RH POSITIVE", "RH NEGATIVE", "POSITIVE", "NEGATIVE"):
                    result_type = "categorical"
                    val_num = None
                else:
                    result_type = "text"
                    val_num = None

                clean_display, footnote_marker = cls.extract_footnote_marker(name_str)
                if not footnote_marker and res_str:
                    fm = re.match(r"^(0[1-9])\s+(.*)", res_str)
                    if fm:
                        footnote_marker = fm.group(1)
                        res_str = fm.group(2)
                        num_m = re.search(r"[-+]?\d*\.?\d+", res_str)
                        if num_m and result_type == "numeric":
                            val_num = float(num_m.group(0))

                test_rec = {
                    "page_number": page_num,
                    "test_name_raw": name_str,
                    "test_name_display": clean_display,
                    "test_name_normalized": clean_display,
                    "test_name_canonical": clean_display,
                    "source_marker": footnote_marker,
                    "result_type": result_type,
                    "value_raw": res_str,
                    "value_numeric": val_num,
                    "value_text": res_str,
                    "observations": observations,
                    "unit_raw": unit_str,
                    "reference_range_raw": ref_str,
                    "reference_raw": ref_str,
                    "panel_name": current_panel_norm,
                    "panel_name_raw": current_panel_raw,
                    "panel_name_normalized": current_panel_norm,
                    "section_name": current_section,
                    "sample_type": sample_type,
                    "source_bbox": [min(s["x0"] for s in r_spans), r["y0"], max(s["x1"] for s in r_spans), r["y1"]],
                    "source_text": " | ".join(s["text"] for s in r_spans),
                    "method": None,
                    "extraction_method": extraction_method,
                    "extraction_confidence": 0.99,
                    "confidence": 0.99,
                    "requires_review": False,
                    "flags_from_report": flag_str,
                    "report_flag": flag_str or None,
                }
                all_results.append(test_rec)
                current_test = test_rec

            # Propagate panel context forward across page boundary
            prev_panel_raw = current_panel_raw
            prev_panel_norm = current_panel_norm
            prev_section = current_section

        return all_results

    @classmethod
    def extract_from_bytes(cls, file_bytes: bytes) -> List[Dict[str, Any]]:
        try:
            doc = pymupdf.open(stream=file_bytes, filetype="pdf")
            return cls.extract_rows_from_doc(doc)
        except Exception as e:
            logger.error(f"PyMuPDF coordinate extraction failed: {e}")
            return []
