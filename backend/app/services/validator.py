import re
import logging
from typing import List, Dict, Any, Tuple
from app.schemas.report import LabResult

logger = logging.getLogger(__name__)

FORBIDDEN_TEST_NAMES = {
    "reference group",
    "non diabetic adults >=18 years",
    "non diabetic adults >= 18 years",
    "at risk (prediabetes)",
    "at risk",
    "prediabetes",
    "diagnosing diabetes",
    "note",
    "notes",
    "important note",
    "comment",
    "comments",
    "clinical comments",
    "interpretation",
    "diagnostic criteria as per",
    "factors increasing esr",
    "factors decreasing esr",
    "decreased levels",
    "increased levels",
    "summary and explanation",
    "significance of the test",
    "test name",
    "result",
    "unit",
    "bio.ref.range",
    "biological reference interval",
}

SECTION_HEADING_KEYWORDS = {
    "complete blood count",
    "cbc",
    "hemogram",
    "liver function test",
    "lft",
    "hepatic profile",
    "kidney function test",
    "kft",
    "renal function",
    "lipid profile",
    "iron profile",
    "iron studies",
    "thyroid profile",
    "tft",
    "glycosylated hemoglobin",
    "hba1c",
    "clinical biochemistry",
    "hematology",
    "immunology",
}


class ReportValidationService:
    """
    Independent validation layer for extracted laboratory diagnostic results.
    Enforces clinical integrity, discards non-result narrative rows, verifies provenance,
    and flags low-confidence or conflicting extraction records.
    """

    @classmethod
    def validate_results(cls, results: List[LabResult]) -> Tuple[List[LabResult], List[Dict[str, Any]]]:
        validated: List[LabResult] = []
        logs: List[Dict[str, Any]] = []
        seen_keys: set = set()

        for item in results:
            raw_name = (item.name.raw if hasattr(item, "name") else getattr(item, "test_name_raw", "")).strip()
            name_lower = raw_name.lower()

            # Rule 1 & 4: Reject forbidden narrative and threshold labels
            if name_lower in FORBIDDEN_TEST_NAMES or any(name_lower.startswith(f) for f in FORBIDDEN_TEST_NAMES):
                logs.append({
                    "action": "REJECTED_NARRATIVE_THRESHOLD",
                    "reason": f"Discarded non-result narrative/threshold label: '{raw_name}'",
                    "item": raw_name,
                    "page": item.provenance.page if hasattr(item, "provenance") else 1
                })
                continue

            # Rule 2: Reject pure section headings
            val_raw = item.result.raw if hasattr(item, "result") else getattr(item, "value_raw", "")
            if name_lower in SECTION_HEADING_KEYWORDS and not val_raw:
                logs.append({
                    "action": "REJECTED_SECTION_HEADING",
                    "reason": f"Discarded standalone section heading: '{raw_name}'",
                    "item": raw_name,
                    "page": item.provenance.page if hasattr(item, "provenance") else 1
                })
                continue

            # Rule 3: Must have a result value
            val_num = item.result.numeric if hasattr(item, "result") else getattr(item, "value_numeric", None)
            if not val_raw and val_num is None:
                logs.append({
                    "action": "REJECTED_EMPTY_VALUE",
                    "reason": f"Discarded row with empty value: '{raw_name}'",
                    "item": raw_name,
                    "page": item.provenance.page if hasattr(item, "provenance") else 1
                })
                continue

            # Rule 8: Page number must be retained
            if hasattr(item, "provenance") and item.provenance.page <= 0:
                item.provenance.page = 1

            # Rule 9: Low confidence detection
            conf = item.provenance.confidence if hasattr(item, "provenance") else getattr(item, "confidence", 1.0)
            if conf < 0.75:
                item.requires_review = True
                logs.append({
                    "action": "FLAGGED_LOW_CONFIDENCE",
                    "reason": f"Low extraction confidence ({conf:.2f}) for '{raw_name}'",
                    "item": raw_name,
                    "page": item.provenance.page if hasattr(item, "provenance") else 1
                })

            # Rule 10: Ensure unique test identity per panel using raw test name
            panel_val = (item.context.panel or "General") if hasattr(item, "context") else getattr(item, "panel_name", "General")
            page_val = item.provenance.page if hasattr(item, "provenance") else 1
            dedup_key = f"{panel_val}::{raw_name.lower()}::{page_val}"
            if dedup_key in seen_keys:
                logs.append({
                    "action": "DEDUPLICATED",
                    "reason": f"Duplicate test entry detected and skipped: '{raw_name}' in panel '{panel_val}'",
                    "item": raw_name,
                    "page": page_val
                })
                continue
            seen_keys.add(dedup_key)

            validated.append(item)

        return validated, logs
