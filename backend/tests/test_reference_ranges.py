"""Cases taken from the 19-page Sterling Accuris sample report used in the audit."""

import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.utils.range_classifier import RefRange, classify, concern, parse_reference_range


def status(value, text):
    return classify(value, parse_reference_range(text))


def test_simple_ranges():
    assert status(14.5, "13.0 - 16.5") == "within"
    assert status(141.0, "74 - 106") == "high"
    assert status(19, "20 - 40") == "low"
    assert status(10570, "4000 - 10000 Absolute Count") == "high"


def test_boundaries_are_inclusive():
    assert status(150000, "150000 - 410000") == "within"
    assert status(410000, "150000 - 410000") == "within"


def test_hdl_60_is_not_high():
    # Lab prints "Low: <40.0 High: >60.0"; the audit found 60 flagged High.
    assert status(60.0, "Low: <40.0 High: >60.0") == "within"
    assert status(61.0, "Low: <40.0 High: >60.0") == "high"
    assert status(39.9, "Low: <40.0 High: >60.0") == "low"


def test_up_to_ranges():
    # Were "Unable to determine" on the live site.
    assert status(3.1, "Up to 5.0") == "within"
    assert status(1.7, "Upto 3.5") == "within"
    assert status(5.0, "Up to 5.0") == "within"
    assert status(5.1, "Up to 5.0") == "high"


def test_strict_less_than():
    assert status(10.5, "< 16.7") == "within"
    assert status(16.7, "< 16.7") == "high"


def test_greater_than():
    assert status(45, "> 40") == "within"
    assert status(40, "> 40") == "low"
    assert status(40, ">= 40") == "within"


def test_qualitative():
    assert status("Absent", "Absent") == "within"
    assert status("Present (+)", "Absent") == "high"
    assert status("Negative", "Negative") == "within"


def test_blood_group_is_informational():
    assert status('"A"', None) == "informational"
    assert status("Positive", None) == "informational"


def test_missing_range_is_unknown():
    assert status(157.07, None) == "unknown"
    assert status(2.0, "Not Estab.") == "unknown"
    assert parse_reference_range("Available upon request") is None


def test_unicode_dashes_and_signs():
    assert parse_reference_range("6.0 – 14.8") == RefRange(low=6.0, high=14.8)
    assert status(5.0, "≤ 5") == "within"


def test_concern_direction():
    assert concern("HDL Cholesterol", "high") is False
    assert concern("HDL Cholesterol", "low") is True
    assert concern("Fasting Blood Sugar", "high") is True
    assert concern("ABO Type", "informational") is False
