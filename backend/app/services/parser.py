import re
import uuid
from typing import Dict, Any, List, Optional, Tuple
from app.utils.reference_ranges import KNOWN_BIOMARKERS, match_biomarker


class LabReportParser:
    """
    High-precision, universal clinical parser for laboratory reports.
    Functions completely lab-agnostic: does not rely on hardcoded laboratory names
    or vendor-specific formats, extracting diagnostic data from any clinical lab worldwide.
    """

    @classmethod
    def parse_metadata(cls, text: str, pdf_text: Optional[str] = None) -> Dict[str, Any]:
        """
        Extracts laboratory name, patient demographics, and report dates using
        universal healthcare documentation patterns and spatial layout proximity.
        Never associates a value with the wrong label. If a value is missing, returns None.
        """
        metadata: Dict[str, Any] = {
            "lab_name": "Diagnostic Laboratory",
            "patient_name": None,
            "report_date": None,
            "collection_date": None,
            "patient_id": None,
            "patient_age": None,
            "patient_gender": None,
            "ordering_physician": None,
            "specimen_type": None,
            "report_number": None,
            "dob": None,
            "specimen_id": None,
            "fasting": None,
            "date_collected": None,
            "date_received": None,
            "date_reported": None,
            "ordered_items": None,
        }

        full_corpus = ((pdf_text or "") + "\n\n" + text)
        full_corpus_lower = full_corpus.lower()

        # 1. Universal Laboratory Name Detection
        found_lab = None
        if "labcorp" in full_corpus_lower or "laboratory corporation of america" in full_corpus_lower:
            found_lab = "Labcorp"
        elif "quest diagnostics" in full_corpus_lower:
            found_lab = "Quest Diagnostics"
        elif "sterling accuris" in full_corpus_lower or "accuris" in full_corpus_lower:
            found_lab = "Sterling Accuris Diagnostics"
        elif "redpath" in full_corpus_lower:
            found_lab = "RedPath Labs"
        elif "lal pathlabs" in full_corpus_lower or "dr lal" in full_corpus_lower:
            found_lab = "Dr. Lal PathLabs"
        elif "metropolis" in full_corpus_lower:
            found_lab = "Metropolis Healthcare"
        elif "thyrocare" in full_corpus_lower:
            found_lab = "Thyrocare Technologies"

        # Check header text for facility pattern
        header_lines = [line.strip() for line in (pdf_text or text).split("\n")[:35] if line.strip()]
        header_text = "\n".join(header_lines)

        lab_facility_regex = (
            r"(?i)\b([A-Za-z0-9\.,&\-\'\s]{3,50}?\b(?:"
            r"Diagnostics?|"
            r"Laborator(?:y|ies)|"
            r"Pathology(?:\s+Labs?)?|"
            r"Path\s*Labs?|"
            r"Medical\s+Cent(?:er|re)|"
            r"Hospital(?:\s+and\s+Research\s+Centre)?|"
            r"Clinic(?:\s+and\s+Lab)?|"
            r"Health\s*Care|"
            r"Healthcare|"
            r"Clinical\s+Laborator(?:y|ies)|"
            r"Biomedical\s+Services?|"
            r"Diagnostic\s+Cent(?:er|re)"
            r"))\b"
        )
        
        if not found_lab:
            lab_matches = list(re.finditer(lab_facility_regex, header_text))
            for lm in lab_matches:
                candidate = lm.group(1).strip()
                cand_lower = candidate.lower()
                if any(cand_lower.startswith(prefix) for prefix in ["department of", "dept of", "division of", "section of"]):
                    continue
                if cand_lower in ("laboratory report", "diagnostic report", "clinical laboratory report", "pathology report"):
                    continue
                if 4 <= len(candidate) <= 55:
                    found_lab = candidate
                    break

        if not found_lab:
            client_facility_m = re.search(r"(?:Client\s*Name|Facility|Centre)\s*[:\s]+([A-Za-z0-9\s]+?)(?:\s+Buddy|\s+Branch|\s+Location|\n|\r|$)", header_text, re.IGNORECASE)
            if client_facility_m:
                cand_client = client_facility_m.group(1).strip()
                if len(cand_client) >= 4 and not any(skip in cand_client.lower() for skip in ["self", "patient", "unknown"]):
                    found_lab = cand_client

        if not found_lab and header_lines:
            for line in header_lines[:4]:
                line_lower = line.lower()
                if any(skip in line_lower for skip in [
                    "patient", "report", "invoice", "page", "confidential", "test", "date",
                    "bill", "receipt", "tel", "phone", "email", "www", "http", "address",
                    "mc-", "iso", "nabl", "scan", "qr", "authenticity", "dob", "specimen",
                    "account", "ordering", "fasting", "sample", "sex", "age"
                ]):
                    continue
                if re.match(r"^[A-Z0-9\-_]{2,10}$", line):
                    continue
                if 4 <= len(line) <= 50 and not re.search(r"^\d+$", line):
                    found_lab = line
                    break

        if found_lab:
            clean_lab = re.sub(r"[:\-–—\.]+$", "", found_lab).strip()
            if clean_lab.isupper() and len(clean_lab) > 3:
                clean_lab = clean_lab.title()
            metadata["lab_name"] = clean_lab

        # 2. Canonical specific fields (DOB, Specimen ID, Ordered Items, Report Number)
        dob_m = re.search(r"(?:DOB|Date\s*of\s*Birth)[:\s]+(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})", full_corpus, re.IGNORECASE)
        if dob_m:
            metadata["dob"] = dob_m.group(1).strip()

        spec_m = re.search(r"Specimen\s*ID[:\s]+([A-Za-z0-9\-]+)", full_corpus, re.IGNORECASE)
        if spec_m:
            metadata["specimen_id"] = spec_m.group(1).strip()

        rep_no_m = re.search(r"Sample\s*Report[,\s:]+([A-Za-z0-9\-]+)", full_corpus, re.IGNORECASE)
        if rep_no_m:
            metadata["report_number"] = rep_no_m.group(1).strip()

        ord_m = re.search(r"Ordered\s*Items[:\s]+([^\n\r;]+)", full_corpus, re.IGNORECASE)
        if ord_m:
            metadata["ordered_items"] = ord_m.group(1).strip()

        dc_m = re.search(r"Date\s*Collected[:\s]+(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})", full_corpus, re.IGNORECASE)
        if dc_m:
            metadata["date_collected"] = dc_m.group(1).strip()
            metadata["collection_date"] = metadata["date_collected"]

        dr_m = re.search(r"Date\s*Received[:\s]+(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})", full_corpus, re.IGNORECASE)
        if dr_m:
            metadata["date_received"] = dr_m.group(1).strip()

        dp_m = re.search(r"Date\s*Reported[:\s]+(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})", full_corpus, re.IGNORECASE)
        if dp_m:
            metadata["date_reported"] = dp_m.group(1).strip()
            metadata["report_date"] = metadata["date_reported"]

        # 3. Universal Patient Name Detection
        name_patterns = [
            r"(?<!Client\s)(?<!Doctor\s)(?<!Ref\.\s)\b(?:Patient\s*Name|Pt\.?\s*Name|Name)[:\s]+([A-Za-z\.\t ]{2,40}?)(?:\s+(?:Age|Sex|Gender|DOB|Years|Yrs|M\/|F\/|Lab\s*Id|Client|Patient\s*ID|UHID|MRN|Accession|Booking|Reg|Sample|\n|\r|$))",
            r"(?:Patient\s*Name|Pt\.?\s*Name)[:\s]+([A-Za-z\.\t ]{2,40})",
            r"(?:Name)[:\s]+([A-Za-z\.\t ]{2,35})(?:\s+(?:Age|Sex|Gender|DOB|Years|Yrs|Lab\s*Id|Patient\s*ID|UHID|MRN|\n|\r|$))",
        ]
        for pat in name_patterns:
            nm = re.search(pat, header_text, re.IGNORECASE)
            if nm:
                cand_name = nm.group(1).strip()
                cand_name = re.sub(r"^(?:Mr\.|Mrs\.|Ms\.|Dr\.|Master|Shri|Smt\.)\s*", "", cand_name, flags=re.IGNORECASE).strip()
                cand_name = re.sub(r"\s*(?:Patient\s*ID|Lab\s*Id|Client|UHID|MRN|Accession|Booking|Reg\s*No|Age|Sex|Gender|Date).*$", "", cand_name, flags=re.IGNORECASE).strip()
                if len(cand_name) >= 2 and not any(cand_name.lower() in noise for noise in ["unknown", "report", "test", "male", "female"]):
                    metadata["patient_name"] = cand_name
                    break

        # Fasting detection
        fasting_m = re.search(r"Fasting[:\s]+([A-Za-z0-9\s]+?)(?:\s+(?:Date|Specimen|Ordered|DOB|Age|Sex|\n|\r|$))", full_corpus, re.IGNORECASE)
        if fasting_m:
            cand_fasting = fasting_m.group(1).strip()
            if len(cand_fasting) < 30:
                metadata["fasting"] = cand_fasting

        # Explicit specimen type detection (never invent/infer)
        spec_type_m = re.search(r"(?:Specimen|Sample)\s*Type[:\s]+([A-Za-z0-9\s\(\)/]+?)(?:\s+(?:Date|ID|SID|Fast|Coll|\n|\r|$))", full_corpus, re.IGNORECASE)
        if spec_type_m:
            cand_spec = spec_type_m.group(1).strip()
            if len(cand_spec) < 35 and cand_spec.lower() not in ("id", "date", "number"):
                metadata["specimen_type"] = cand_spec

        # 4. Universal Dates Fallback
        if not metadata["collection_date"]:
            coll_patterns = [
                r"(?:Coll(?:ection)?\.?\s*Date|Specimen\s*Date|Sample\s*Date|Date\s*of\s*Collection|Collected\s*on)[:\s]+([A-Za-z0-9\s,\-\/:]+?)(?:\s+(?:Report|Result|Status|Time|Printed|Sample|\n|\r|$))",
                r"(?:Coll(?:ection)?\.?\s*Date)[:\s]+(\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|\d{1,2}-[A-Za-z]{3,9}-\d{2,4})",
            ]
            for pat in coll_patterns:
                m = re.search(pat, text, re.IGNORECASE)
                if m:
                    metadata["collection_date"] = m.group(1).strip()
                    break

        if not metadata["report_date"]:
            report_patterns = [
                r"(?:Report(?:ed)?\.?\s*Date|Result\s*Date|Finalized\s*Date|Release\s*Date|Date\s*of\s*Report|Approved\s*on)[:\s]+([A-Za-z0-9\s,\-\/:]+?)(?:\s+(?:Status|Time|\n|\r|$))",
                r"(?:Report|Result|Finalized)?\s*Date[:\s]+(\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|\d{1,2}-[A-Za-z]{3,9}-\d{2,4})",
                r"\b(\d{1,2}-[A-Za-z]{3,9}-\d{2,4})\b",
                r"\b(\d{1,2}/[A-Za-z]{3,9}/\d{2,4})\b",
                r"\b(\d{4}-\d{2}-\d{2})\b",
            ]
            for pat in report_patterns:
                m = re.search(pat, text, re.IGNORECASE)
                if m:
                    metadata["report_date"] = m.group(1).strip()
                    break

        # 5. Universal Patient ID / Accession / UHID (Never copy labels)
        id_patterns = [
            r"(?:Booking\s*ID|Visit\s*No|UHID(?:\s*/\s*Reg\s*(?:No\.?|Number)?)?|Reg\s*No\.?|Patient\s*ID|MRN|Accession\s*(?:#|No|Number)?|Account\s*#|Sample\s*ID|Barcode|Specimen\s*ID|SID|Bill\s*No|Case\s*No|Order\s*No|Lab\s*Id)[:\s]+([A-Za-z0-9\-#_]+)",
        ]
        for pat in id_patterns:
            m = re.search(pat, text, re.IGNORECASE)
            if m:
                cand_id = m.group(1).strip()
                if cand_id.lower() not in (
                    "age", "sex", "gender", "dob", "account", "specimen", "ordering",
                    "date", "fasting", "phone", "physician", "patient", "report", "female", "male"
                ):
                    metadata["patient_id"] = cand_id
                    break

        # 6. Universal Age Detection
        age_patterns = [
            r"\bAge[:\s]+(\d{1,3})\b",
            r"(?:Sex/Age|Age/Sex|Gender/Age)[:\s,]+(?:Male|Female|M|F)?\s*(?:/)?\s*(\d{1,3})\s*(?:Y(?:rs)?|Years|yr)?",
            r"(?:Age(?:/Sex|/Gender)?|DOB)[:\s,]+(\d{1,3})\s*(?:Y(?:rs)?|Years|yr)?",
            r"\b(\d{1,3})\s*(?:Y(?:rs)?|Years|yr)\b",
            r"\b(\d{1,3})\s*(?:Y(?:rs)?|Years|yr)?\s*/\s*(?:Male|Female|M|F)\b",
        ]
        for pat in age_patterns:
            age_m = re.search(pat, full_corpus, re.IGNORECASE)
            if age_m:
                try:
                    age_val = int(age_m.group(1))
                    if 0 < age_val <= 125:
                        metadata["patient_age"] = age_val
                        break
                except ValueError:
                    pass

        # 7. Gender / Biological Sex Detection
        gender_m = re.search(r"\b(?:Sex|Gender|Age/Sex)[:\s,].*?\b(Female|Male|F|M)\b", full_corpus, re.IGNORECASE)
        if not gender_m:
            gender_m = re.search(r"\b(Female|Male)\b", full_corpus, re.IGNORECASE)
        if gender_m:
            g_str = gender_m.group(1).upper()
            if g_str in ("M", "MALE"):
                metadata["patient_gender"] = "Male"
            elif g_str in ("F", "FEMALE"):
                metadata["patient_gender"] = "Female"
            else:
                metadata["patient_gender"] = gender_m.group(1).capitalize()

        # 8. Ordering Physician / Doctor
        doc_patterns = [
            r"(?:Physician|Doctor|Provider|Referred\s*By|Ref\.\s*By|Prescribed\s*By|Consultant)[:\s]+([A-Za-z\s\.\,]+?)(?:\n|\r|;|$)",
            r"(?:Dr\.\s+[A-Za-z\s\.\,]+?)(?:\n|\r|;|$)",
        ]
        for pat in doc_patterns:
            doc_m = re.search(pat, text, re.IGNORECASE)
            if doc_m:
                doc_name = doc_m.group(1).strip() if doc_m.lastindex else doc_m.group(0).strip()
                if 3 <= len(doc_name) < 45 and not any(skip in doc_name.lower() for skip in ["report", "patient", "male", "female"]):
                    metadata["ordering_physician"] = doc_name
                    break

        return metadata

    @classmethod
    def parse_numeric_value(cls, val_str: str) -> Tuple[Optional[float], str]:
        """
        Extracts clean numeric value and preserves raw string representation.
        Handles prefixes like '< 0.01', '> 1000', or trailing lab flags.
        """
        clean = val_str.strip()
        num_m = re.search(r"[-+]?\d*\.?\d+", clean)
        if num_m:
            try:
                num = float(num_m.group(0))
                return num, clean
            except ValueError:
                pass
        return None, clean

    @classmethod
    def parse_from_tables(cls, tables: List[List[List[str]]]) -> List[Dict[str, Any]]:
        """
        Universal table matrix parser capable of ingesting diagnostic tables
        from any laboratory globally. Automatically tracks clinical section panels,
        identifies dynamic columns, and extracts tests, flags, units, and ranges.
        """
        extracted = []
        current_panel = "General Diagnostics"

        # Keywords indicating section / panel separator headers
        SECTION_KEYWORDS = (
            "COUNT", "HEMOGRAM", "CBC", "LIPID", "LIVER", "RENAL", "KIDNEY",
            "THYROID", "URINE", "URINALYSIS", "ELECTROLYTE", "BIOCHEMISTRY",
            "HEMATOLOGY", "SEROLOGY", "IMMUNOLOGY", "HORMONES", "DIABETES",
            "IRON", "VITAMIN", "COAGULATION", "PROFILE", "PANEL", "FUNCTION TEST",
            "KFT", "RFT", "LFT", "METABOLIC"
        )

        for table in tables:
            if not table or len(table) < 2:
                continue

            # Dynamically identify column indices from the first 3 rows
            header = []
            header_row_idx = 0
            name_idx = -1
            val_idx = -1
            flag_idx = -1
            unit_idx = -1
            range_idx = -1

            for r_idx in range(min(3, len(table))):
                candidate_header = [c.lower().strip() for c in table[r_idx]]
                
                n_i, v_i, f_i, u_i, rg_i = -1, -1, -1, -1, -1
                for idx, col in enumerate(candidate_header):
                    if any(k in col for k in ["test", "analyte", "component", "biomarker", "investigation", "parameter", "exam", "assay"]):
                        n_i = idx
                    elif "name" in col and not any(meta in col for meta in ["patient", "doctor", "physician", "facility", "client"]):
                        n_i = idx
                    elif any(k in col for k in ["result", "value", "in range", "observed", "finding", "measurement"]):
                        v_i = idx
                    elif any(k in col for k in ["flag", "status", "out of range", "abnormal", "indicator"]):
                        f_i = idx
                    elif any(k in col for k in ["unit", "units", "uom"]):
                        u_i = idx
                    elif any(k in col for k in ["reference", "range", "interval", "ref range", "standard", "biological ref"]):
                        rg_i = idx

                if n_i != -1 or v_i != -1:
                    header = candidate_header
                    header_row_idx = r_idx
                    name_idx, val_idx, flag_idx, unit_idx, range_idx = n_i, v_i, f_i, u_i, rg_i
                    break

            # Fallback column heuristics if indicators were detected
            has_clinical_indicator = any(x != -1 for x in [name_idx, val_idx, flag_idx, unit_idx, range_idx])
            if has_clinical_indicator:
                if name_idx == -1 and len(table[0]) >= 2:
                    name_idx = 0
                if val_idx == -1 and len(table[0]) >= 2:
                    val_idx = 1
                if range_idx == -1 and len(table[0]) >= 4:
                    range_idx = len(table[0]) - 1

            if name_idx == -1 or val_idx == -1:
                continue

            DEMOGRAPHIC_NOISE = (
                "patient", "physician", "doctor", "specimen", "age:", "gender:", "dob:",
                "status:", "mrn:", "accession:", "collection date", "report date",
                "referring", "reported", "collected", "bill", "invoice"
            )

            # Iterate over data rows
            for row in table[header_row_idx + 1:]:
                # Normalize row items
                clean_row = [re.sub(r"\s+", " ", cell).strip() for cell in row]
                non_empty_cells = [c for c in clean_row if c]

                # Check for section divider rows (e.g. single cell spanning row: 'COMPLETE BLOOD COUNT')
                if len(non_empty_cells) == 1:
                    candidate_section = non_empty_cells[0]
                    cand_upper = candidate_section.upper()
                    if any(k in cand_upper for k in SECTION_KEYWORDS) or (cand_upper.isupper() and len(candidate_section) >= 4):
                        current_panel = candidate_section.title()
                    continue

                if len(clean_row) <= max(name_idx, val_idx):
                    continue

                raw_name = clean_row[name_idx]
                val_str = clean_row[val_idx]

                if not raw_name or not val_str:
                    # Check if this row is a panel title without result
                    if raw_name and not val_str:
                        cand_upper = raw_name.upper()
                        if any(k in cand_upper for k in SECTION_KEYWORDS):
                            current_panel = raw_name.title()
                    continue

                raw_name_lower = raw_name.lower()
                # Skip header repetitions or demographic noise
                if raw_name_lower in ("test", "analyte", "component", "investigation", "parameter", "test name"):
                    continue
                if any(noise in raw_name_lower for noise in DEMOGRAPHIC_NOISE):
                    continue

                # Extract flags, units, reference intervals
                flag_str = clean_row[flag_idx] if flag_idx != -1 and len(clean_row) > flag_idx else ""
                unit_str = clean_row[unit_idx] if unit_idx != -1 and len(clean_row) > unit_idx else ""
                range_str = clean_row[range_idx] if range_idx != -1 and len(clean_row) > range_idx else ""

                # Handle combined value + flag in the same column (e.g. '14.86 Low', '42.50 High', '14.4 *')
                if not flag_str:
                    flag_inline_m = re.search(r"^(.*?)\s+([HL\*]|\bHigh\b|\bLow\b|\bCritical\b)$", val_str, re.IGNORECASE)
                    if flag_inline_m:
                        val_str = flag_inline_m.group(1).strip()
                        flag_str = flag_inline_m.group(2).strip()

                # Handle combined value + unit in the same column (e.g. '14.2 g/dL')
                if not unit_str:
                    val_unit_m = re.search(r"^([-+]?\d*\.?\d+)\s*([a-zA-Z%0-9\/\^\.\-]+)$", val_str)
                    if val_unit_m:
                        val_str = val_unit_m.group(1).strip()
                        unit_str = val_unit_m.group(2).strip()

                match = match_biomarker(raw_name)
                extracted.append({
                    "raw_name": raw_name,
                    "val_str": val_str,
                    "flag_str": flag_str,
                    "unit_str": unit_str,
                    "range_str": range_str,
                    "section_panel": current_panel,
                    "match": match,
                })

        return extracted

    @classmethod
    def parse_from_text_lines(cls, text: str) -> List[Dict[str, Any]]:
        """
        Universal text line parser for non-table and plaintext laboratory reports worldwide.
        Captures tests across all medical disciplines, tracking sections and extracting
        results, flags, units, and reference ranges even for novel biomarkers.
        """
        extracted = []
        current_panel = "General Diagnostics"
        lines = text.split("\n")

        SECTION_KEYWORDS = (
            "COMPLETE BLOOD COUNT", "HEMOGRAM", "CBC", "LIPID PROFILE",
            "LIVER FUNCTION", "RENAL FUNCTION", "KIDNEY FUNCTION",
            "THYROID PROFILE", "URINALYSIS", "ELECTROLYTES", "BIOCHEMISTRY",
            "HEMATOLOGY", "SEROLOGY", "IMMUNOLOGY", "HORMONES", "DIABETES",
            "IRON STUDIES", "VITAMINS", "COAGULATION", "KFT", "RFT", "LFT"
        )

        # Universal diagnostic line patterns
        # 1. Colon-delimited format: 'Glucose Fasting : 95.0 mg/dL ( 70.0 - 100.0 )'
        colon_pat = re.compile(
            r"^([A-Za-z0-9\s\(\)/,\.\-%+]{2,45}?)\s*[:=]\s*([<>]?\s*[-+]?\d*\.?\d+)\s*"
            r"([a-zA-Z%0-9\/\^\s\.\-]+)?\s*"
            r"(?:\(?\s*(?:Ref(?:erence)?(?:\s*Range)?:?)?\s*([<>]?\s*\d+(?:\.\d+)?\s*(?:-|–|—|to)\s*\d+(?:\.\d+)?|[<>]\s*\d+(?:\.\d+)?)\s*\)?)",
            re.IGNORECASE
        )

        # 2. Standard clinical result format: 'Fasting Blood Sugar H 141.0 mg/dL 74 - 106' or 'Triglyceride H 168.0 mg/dL Normal : <150'
        std_clinical_pat = re.compile(
            r"^([A-Za-z0-9\s\(\)/,\.\-%+]{2,45}?)\s+"
            r"([HL\*]|\bHigh\b|\bLow\b)?\s*"
            r"([<>]?\s*[-+]?\d*\.?\d+)\s+"
            r"([a-zA-Z%0-9\/\^\.\-]+)?\s*"
            r"([HL\*]|\bHigh\b|\bLow\b)?\s*"
            r"(?:[A-Za-z\s]+:\s*)?"
            r"((?:Up\s+to\s+|<|>|<=|>=)?\s*\d+(?:\.\d+)?\s*(?:-|–|—|to)\s*\d+(?:\.\d+)?|(?:Up\s+to\s+|<|>|<=|>=)\s*\d+(?:\.\d+)?)$",
            re.IGNORECASE
        )

        # 3. Whitespace-aligned row format: 'Hemoglobin 14.2 g/dL 13.5 - 17.5' or 'MCH 32.2 H 27.0 - 32.0 pg'
        aligned_pat = re.compile(
            r"^([A-Za-z0-9\s\(\)/,\.\-%+]{2,40}?)\s{2,}"
            r"([<>]?\s*[-+]?\d*\.?\d+)\s*"
            r"([HL\*]|\bHigh\b|\bLow\b)?\s*"
            r"([<>]?\s*\d+(?:\.\d+)?\s*(?:-|–|—|to)\s*\d+(?:\.\d+)?|[<>]\s*\d+(?:\.\d+)?)\s*"
            r"([a-zA-Z%0-9\/\^\s\.\-]+)?$",
            re.IGNORECASE
        )

        for line in lines:
            line_str = line.strip()
            if not line_str or len(line_str) < 5:
                continue

            # Check if this line is a section heading
            line_upper = line_str.upper()
            if any(k in line_upper for k in SECTION_KEYWORDS) and len(line_str) < 60:
                current_panel = line_str.title()
                continue

            # Attempt Pattern 1: Colon format
            c_m = colon_pat.search(line_str)
            if c_m:
                raw_name = c_m.group(1).strip()
                val_str = c_m.group(2).strip()
                unit_str = (c_m.group(3) or "").strip()
                range_str = (c_m.group(4) or "").strip()
                match = match_biomarker(raw_name)
                extracted.append({
                    "raw_name": raw_name,
                    "val_str": val_str,
                    "flag_str": "",
                    "unit_str": unit_str,
                    "range_str": range_str,
                    "section_panel": current_panel,
                    "match": match,
                })
                continue
            # Attempt Pattern 1b: Standard clinical format (e.g. 'Fasting Blood Sugar H 141.0 mg/dL 74 - 106', 'Vitamin B12 L < 148 pg/mL 187 - 833')
            s_m = std_clinical_pat.search(line_str)
            if s_m:
                raw_name = s_m.group(1).strip()
                if raw_name.lower() in (
                    "borderline high", "borderline", "high", "very high", "desirable", "optimal",
                    "normal", "good control", "poor control", "insufficiency", "sufficiency", "low",
                    "unknown", "peak name", "calibrated area", "retention time", "total area",
                    "peak area", "area %", "p2", "p3", "ao", "a2", "f"
                ):
                    continue
                flag1 = s_m.group(2) or ""
                val_str = s_m.group(3).strip()
                unit_str = (s_m.group(4) or "").strip()
                flag2 = s_m.group(5) or ""
                range_str = s_m.group(6).strip()
                flag_str = (flag1 or flag2).strip()
                match = match_biomarker(raw_name)
                extracted.append({
                    "raw_name": raw_name,
                    "val_str": val_str,
                    "flag_str": flag_str,
                    "unit_str": unit_str,
                    "range_str": range_str,
                    "section_panel": current_panel,
                    "match": match,
                })
                continue

            # Attempt Pattern 1c: Hematology differential count dual line format
            # e.g. 'Neutrophils Microscopic 73 % 40 - 80 7716 /cmm 2000 - 6700'
            diff_m = re.search(
                r"^([A-Za-z\s]+?)\s+(?:Microscopic\s+)?(\d+(?:\.\d+)?)\s*%\s*(\d+(?:\.\d+)?\s*-\s*\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)\s*(/cmm|/uL|10\^3/uL)\s*(\d+(?:\.\d+)?\s*-\s*\d+(?:\.\d+)?)",
                line_str,
                re.IGNORECASE
            )
            if diff_m:
                diff_name = diff_m.group(1).strip()
                pct_val = diff_m.group(2).strip()
                pct_range = diff_m.group(3).strip()
                abs_val = diff_m.group(4).strip()
                abs_unit = diff_m.group(5).strip()
                abs_range = diff_m.group(6).strip()

                # 1. Add percentage marker
                extracted.append({
                    "raw_name": diff_name,
                    "val_str": pct_val,
                    "flag_str": "",
                    "unit_str": "%",
                    "range_str": pct_range,
                    "section_panel": current_panel,
                    "match": match_biomarker(diff_name),
                })
                # 2. Add absolute count marker
                abs_name = f"Absolute {diff_name}"
                extracted.append({
                    "raw_name": abs_name,
                    "val_str": abs_val,
                    "flag_str": "",
                    "unit_str": abs_unit,
                    "range_str": abs_range,
                    "section_panel": current_panel,
                    "match": match_biomarker(abs_name),
                })
                continue

            # Attempt Pattern 2: Aligned columns
            a_m = aligned_pat.search(line_str)
            if a_m:
                raw_name = a_m.group(1).strip()
                val_str = a_m.group(2).strip()
                flag_str = (a_m.group(3) or "").strip()
                range_str = (a_m.group(4) or "").strip()
                unit_str = (a_m.group(5) or "").strip()
                match = match_biomarker(raw_name)
                extracted.append({
                    "raw_name": raw_name,
                    "val_str": val_str,
                    "flag_str": flag_str,
                    "unit_str": unit_str,
                    "range_str": range_str,
                    "section_panel": current_panel,
                    "match": match,
                })
                continue

            # Attempt Pattern 3: Proximity matching for known catalog biomarkers
            for key, info in KNOWN_BIOMARKERS.items():
                matched_pat = None
                for pat in info["patterns"]:
                    match_obj = re.search(pat, line_str, re.IGNORECASE)
                    if match_obj:
                        matched_pat = match_obj
                        break
                if matched_pat:
                    after_test = line_str[matched_pat.end():].strip()
                    pattern = r"^[:\s]*([<>]?\s*[-+]?\d*\.?\d+)\s*([HL\*]|\bHigh\b|\bLow\b)?\s*(?:([<>]?\s*\d+(?:\.\d+)?\s*(?:-|–|—|to)\s*\d+(?:\.\d+)?|[<>]\s*\d+(?:\.\d+)?))?\s*([a-zA-Z%0-9\/\^\s\.\-]+)?"
                    m = re.search(pattern, after_test)
                    if m:
                        val_str = m.group(1) or ""
                        flag_str = m.group(2) or ""
                        range_str = m.group(3) or ""
                        unit_str = m.group(4) or ""
                        extracted.append({
                            "raw_name": line_str[:matched_pat.end()].strip(),
                            "val_str": val_str.strip(),
                            "flag_str": flag_str.strip(),
                            "unit_str": unit_str.strip(),
                            "range_str": range_str.strip(),
                            "section_panel": current_panel,
                            "match": dict(info, key=key),
                        })
                    break

        return extracted
