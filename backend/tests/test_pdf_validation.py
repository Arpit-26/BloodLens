import os
import sys
import pymupdf
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.main import app

client = TestClient(app)


def _make_pdf_bytes(text: str) -> bytes:
    doc = pymupdf.open()
    page = doc.new_page()
    if text:
        page.insert_text((72, 72), text)
    return doc.tobytes()


def test_rejects_non_pdf_bytes():
    res = client.post(
        "/api/extract",
        files={"file": ("fake.pdf", b"not a real pdf binary", "application/pdf")},
    )
    assert res.status_code == 422
    assert res.json()["error"]["code"] == "INVALID_FILE_TYPE"


def test_rejects_blank_pdf():
    blank_pdf = _make_pdf_bytes("")
    res = client.post(
        "/api/extract",
        files={"file": ("blank.pdf", blank_pdf, "application/pdf")},
    )
    assert res.status_code == 422
    assert res.json()["error"]["code"] == "UNREADABLE_DOCUMENT"


def test_rejects_invoice_pdf():
    invoice_pdf = _make_pdf_bytes(
        "ACME SOFTWARE INVOICE\n"
        "Invoice #1042\n"
        "Date: 12-12-2026\n"
        "Cloud Hosting 2 x 50.00 = 100.00 USD\n"
        "Total Due: 354.00 USD\n"
    )
    res = client.post(
        "/api/extract",
        files={"file": ("invoice.pdf", invoice_pdf, "application/pdf")},
    )
    assert res.status_code == 422
    assert res.json()["error"]["code"] == "NOT_A_LAB_REPORT"


def test_rejects_audit_or_article_pdf():
    article_pdf = _make_pdf_bytes(
        "BloodLens audit and upgrade plan\n"
        "Performance 55 61\n"
        "Accessibility 89 89\n"
        "Lighthouse 12 runs on blood-lens.vercel.app\n"
        "Top five fixes:\n"
        "1. Subset Material Symbols: 3,943 KiB down to 8 KiB.\n"
    )
    res = client.post(
        "/api/extract",
        files={"file": ("audit.pdf", article_pdf, "application/pdf")},
    )
    assert res.status_code == 422
    assert res.json()["error"]["code"] == "NOT_A_LAB_REPORT"


def test_accepts_minimal_valid_blood_report_pdf():
    lab_pdf = _make_pdf_bytes(
        "Apollo Diagnostics\n"
        "Patient Name: Rahul Sharma\n"
        "Test Name Result Unit Biological Ref. Interval\n"
        "Hemoglobin 14.2 g/dL 13.0 - 17.0\n"
        "WBC Count 6500 /cmm 4000 - 10000\n"
    )
    res = client.post(
        "/api/extract",
        files={"file": ("apollo_cbc.pdf", lab_pdf, "application/pdf")},
    )
    assert res.status_code == 200
    assert res.json()["summary"]["total_tests"] == 2
