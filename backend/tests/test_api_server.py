import os
import sys
import json

# Ensure backend root is on sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health():
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "healthy"
    print("[PASS] GET /api/health:", data)

def test_pdf_upload_endpoint():
    pdf_path = os.path.join(os.path.dirname(__file__), "fixtures", "sample_blood_report.pdf")
    if not os.path.exists(pdf_path):
        from tests.fixtures.generate_sample_pdf import create_sample_blood_report
        create_sample_blood_report(pdf_path)

    with open(pdf_path, "rb") as f:
        files = {"file": ("sample_blood_report.pdf", f, "application/pdf")}
        res = client.post("/api/extract", files=files)

    assert res.status_code == 200, f"Expected 200, got {res.status_code}: {res.text}"
    json_data = res.json()
    
    assert "report" in json_data
    assert "summary" in json_data
    assert "results" in json_data
    assert "extraction" in json_data
    assert json_data["summary"]["total_tests"] >= 20

    print(f"[PASS] POST /api/extract:")
    print(f"       Report ID: {json_data['report']['report_id']}")
    print(f"       Lab Name: {json_data['report']['lab_name']}")
    print(f"       Total Biomarkers: {json_data['summary']['total_tests']}")
    print(f"       Abnormal Markers: {json_data['summary']['abnormal']} -> {json_data['summary']['abnormal_tests']}")

if __name__ == "__main__":
    test_health()
    test_pdf_upload_endpoint()
