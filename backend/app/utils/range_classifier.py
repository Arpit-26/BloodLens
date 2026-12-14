"""
Reference-range parsing and classification for BloodLens.

Fixes classification problems identified in the clinical audit:
  * HDL 60 mg/dL with "Low: <40.0 High: >60.0" is within range (60 is not > 60).
    Strict and inclusive limits are kept apart.
  * "Up to 5.0" / "Upto 3.5" ranges are parsed as <= 5.0.
  * Qualitative results without a reference range (e.g. blood group "A", "Positive")
    are classified as "informational" and excluded from range counts.
  * Favourable highs (e.g. high HDL) have `concern(name, status) == False` so the UI
    does not highlight them as concerning.
"""

from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Literal, Optional

Status = Literal["low", "high", "within", "informational", "unknown"]

_NUM = r"(\d+(?:\.\d+)?)"


@dataclass(frozen=True)
class RefRange:
    low: Optional[float] = None
    high: Optional[float] = None
    low_inclusive: bool = True  # value == low counts as within range
    high_inclusive: bool = True  # value == high counts as within range
    qualitative: Optional[str] = None  # e.g. "Absent", "Negative"

    @property
    def is_numeric(self) -> bool:
        return self.low is not None or self.high is not None


def _f(s: str) -> float:
    return float(s.replace(",", ""))


def parse_reference_range(text: Optional[str]) -> Optional[RefRange]:
    """Parse the reference text printed by the lab. Returns None when there is nothing usable."""
    if not text:
        return None
    t = " ".join(text.replace("–", "-").replace("—", "-").replace("≤", "<=").replace("≥", ">=").split())
    t_l = t.lower()

    if re.search(r"not\s*estab|available upon request|upon request|not provided|see note|see comment|^-+$", t_l):
        return None

    # "Low: <40.0 High: >60.0" -> normal band is 40 <= x <= 60
    m = re.search(rf"low\s*:?\s*<\s*{_NUM}.*?high\s*:?\s*>\s*{_NUM}", t_l)
    if m:
        return RefRange(low=_f(m.group(1)), high=_f(m.group(2)), low_inclusive=True, high_inclusive=True)

    # "13.0 - 16.5", "4000 - 10000 Absolute Count"
    m = re.search(rf"{_NUM}\s*(?:-|to)\s*{_NUM}", t_l.replace(",", ""))
    if m and not re.match(r"^\s*(<|>|up\s*to|upto)", t_l):
        return RefRange(low=_f(m.group(1)), high=_f(m.group(2)))

    # "Up to 5.0", "Upto 3.5", "<= 5"
    m = re.search(rf"(?:up\s*to|upto|<=)\s*{_NUM}", t_l)
    if m:
        return RefRange(high=_f(m.group(1)), high_inclusive=True)

    # "< 16.7" (strict)
    m = re.search(rf"(?:<|less\s+than)\s*{_NUM}", t_l)
    if m:
        return RefRange(high=_f(m.group(1)), high_inclusive=False)

    # ">= 40"
    m = re.search(rf">=\s*{_NUM}", t_l)
    if m:
        return RefRange(low=_f(m.group(1)), low_inclusive=True)

    # "> 40" (strict)
    m = re.search(rf"(?:>|greater\s+than)\s*{_NUM}", t_l)
    if m:
        return RefRange(low=_f(m.group(1)), low_inclusive=False)

    # Qualitative expectations: "Absent", "Negative", "Non reactive", "Nil"
    m = re.fullmatch(r"(absent|negative|non[\s-]?reactive|nil|not detected)", t_l)
    if m:
        return RefRange(qualitative=m.group(1))

    return None


_ABSENT_WORDS = re.compile(r"^(absent|negative|non[\s-]?reactive|nil|not detected|normal)\b", re.I)


def classify(value: float | str | None, ref: Optional[RefRange]) -> Status:
    """Deterministic status of one result against its printed range."""
    if value is None:
        return "unknown"

    numeric: Optional[float]
    if isinstance(value, (int, float)):
        numeric = float(value)
    else:
        v = value.strip()
        try:
            numeric = _f(v)
        except ValueError:
            numeric = None
        if numeric is None:
            if ref is not None and ref.qualitative:
                return "within" if _ABSENT_WORDS.match(v) else "high"
            if ref is not None and ref.is_numeric and _ABSENT_WORDS.match(v):
                numeric = 0.0
            else:
                # Blood group, morphology text and similar: nothing to compare with.
                return "informational"

    if ref is None or not ref.is_numeric:
        return "unknown"

    if ref.low is not None:
        if numeric < ref.low or (numeric == ref.low and not ref.low_inclusive):
            return "low"
    if ref.high is not None:
        if numeric > ref.high or (numeric == ref.high and not ref.high_inclusive):
            return "high"
    return "within"


# Results where being outside the range in one direction is generally not a concern.
FAVOURABLE_HIGH = {"hdl", "hdl cholesterol", "hdl cholesterol (good)", "hdl-c"}


def concern(test_name: str, status: Status) -> bool:
    """Whether the status should be highlighted as something to discuss."""
    if status in ("within", "informational", "unknown"):
        return False
    if status == "high" and test_name.strip().lower() in FAVOURABLE_HIGH:
        return False
    return True
