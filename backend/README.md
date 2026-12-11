# BloodLens Backend: Clinical Laboratory Report Extraction Engine

High-precision clinical laboratory PDF extraction pipeline with deterministic reference range validation and RAG-ready context generation for downstream Large Language Models (LLMs).

---

## 🔬 What Clinical Information is Extracted

BloodLens parses unstructured diagnostic laboratory PDFs into a structured, validated, and normalized schema designed specifically for clinical reasoning and downstream Retrieval-Augmented Generation (RAG):

### 1. Document & Demographic Metadata
- **Laboratory Facility:** Lab name, facility identifier, CLIA / CAP accreditation markers.
- **Specimen Information:** Specimen type (e.g. Venous Blood, Serum, Plasma), Collection timestamp, Report verification date.
- **Patient Context:** Patient ID, biological sex, age (critical for gender- and age-adjusted reference ranges), ordering clinician.

### 2. Multi-Panel Biomarker Results (60+ Standard Analytes)
- **Complete Blood Count (CBC):** WBC, RBC, Hemoglobin, Hematocrit, MCV, MCH, MCHC, RDW, Platelet Count, Differential (Neutrophils, Lymphocytes, Monocytes, Eosinophils, Basophils).
- **Comprehensive Metabolic Panel (CMP):** Glucose, Calcium, Sodium, Potassium, Chloride, CO2 / Bicarbonate, Blood Urea Nitrogen (BUN), Creatinine, eGFR.
- **Liver Function Panel:** Total Protein, Albumin, Globulin, A/G Ratio, Total Bilirubin, Direct Bilirubin, Alkaline Phosphatase (ALP), ALT / SGPT, AST / SGOT.
- **Lipid Profile:** Total Cholesterol, Triglycerides, HDL Cholesterol, LDL Cholesterol, VLDL, Non-HDL Cholesterol, Total/HDL Ratio.
- **Endocrine & Thyroid:** TSH, Free T4, Free T3.
- **Vitamins, Iron & Mineral Stores:** Vitamin D 25(OH), Vitamin B12, Serum Ferritin, Serum Iron, TIBC.

### 3. Deterministic Validation & Clinical Normalization
- **Canonical Standardization:** Maps noisy lab synonyms (e.g. `SGPT`, `ALT`, `Alanine Transaminase`) to canonical clinical identifiers.
- **Boundary Parsing:** Correctly parses double-ended intervals (`13.5 - 17.5`), lower inequality thresholds (`> 60`), and upper ceiling thresholds (`< 200`, `< 100`).
- **Deterministic Status Evaluation:** Eliminates LLM hallucination risk by evaluating numerical values deterministically against printed reference intervals:
  - `normal`: Within published interval.
  - `low` / `high`: Outside printed interval.
  - `critical_low` / `critical_high`: Flagged if value exceeds dangerous deviation bounds (e.g. >35% below floor or >50% above ceiling).

### 4. RAG-Ready Context Generation (`rag_context`)
The backend prepares downstream RAG context upfront so the LLM application does not have to perform pre-processing or chunking:
- **`patient_summary`**: Dense clinical paragraph summarizing total tests, out-of-range analytes, and patient demographics.
- **`formatted_prompt_context`**: Clean Markdown tables formatted for zero-latency direct injection into system prompts.
- **`search_queries`**: Targeted clinical search queries generated for each out-of-range biomarker (ideal for PubMed, MedlinePlus, or vector search retrieval).
- **`text_chunks`**: Semantically partitioned chunks with metadata (`panel`, `has_abnormals`, `abnormal_markers`) ready for direct ingestion into vector stores (Chroma, Pinecone, FAISS, Weaviate).
- **`focus_areas`**: List of highlighted clinical abnormalities categorized by organ system.

---

## 📐 JSON Schema Structure

A successful extraction from `POST /api/extract` returns the following schema:

```json
{
  "report_id": "rpt_d476fb0ae14f",
  "file_name": "sample_blood_report.pdf",
  "file_size_bytes": 5765,
  "lab_name": "CityCare Diagnostics",
  "report_date": "2026-09-18",
  "collection_date": "2026-09-18",
  "patient_id": "#CCD-8829",
  "patient_age": 42,
  "patient_gender": "Male",
  "ordering_physician": "Dr. Sarah Jenkins, MD",
  "specimen_type": "Blood (Serum/Plasma)",
  "total_tests": 34,
  "in_range_count": 27,
  "high_count": 5,
  "low_count": 2,
  "abnormal_count": 7,
  "abnormal_tests": [
    "Fasting Blood Glucose",
    "Estimated GFR (eGFR)",
    "Alanine Aminotransferase (ALT / SGPT)",
    "Total Cholesterol",
    "Triglycerides",
    "LDL Cholesterol (Calculated)",
    "Vitamin D (25-Oh)"
  ],
  "panels": [
    {
      "category": "Complete Blood Count (CBC)",
      "total_markers": 13,
      "in_range_count": 13,
      "abnormal_count": 0,
      "abnormal_markers": [],
      "tests": [...]
    },
    {
      "category": "Lipid Profile",
      "total_markers": 4,
      "in_range_count": 1,
      "abnormal_count": 3,
      "abnormal_markers": ["Total Cholesterol", "Triglycerides", "LDL Cholesterol (Calculated)"],
      "tests": [...]
    }
  ],
  "results": [
    {
      "id": "test_fasting_blood_glucose_e4b8a1",
      "test_name": "Fasting Blood Glucose",
      "raw_name": "Fasting Blood Glucose",
      "category": "Metabolic & Glucose",
      "value": 108.0,
      "value_text": "108",
      "unit": "mg/dL",
      "reference_low": 70.0,
      "reference_high": 99.0,
      "reference_text": "70.0 - 99.0",
      "status": "high",
      "lab_flag": "H",
      "organ_system": "Endocrine & Metabolic",
      "clinical_description": "Primary circulating energy sugar used by human cells, regulated by insulin and glucagon.",
      "significance_note": "Result is elevated above the upper laboratory threshold (70.0 - 99.0)."
    }
  ],
  "rag_context": {
    "patient_summary": "Laboratory diagnostic report for 42-year-old Male issued by CityCare Diagnostics on 2026-09-18. A total of 34 biomarkers were evaluated (27 within normal limits, 7 out of range). Notable out-of-range findings include: Fasting Blood Glucose (108 mg/dL [HIGH]), Estimated GFR (eGFR) (58.0 mL/min/1.73m2 [LOW]), Alanine Aminotransferase (ALT / SGPT) (54 U/L [HIGH]), Total Cholesterol (215 mg/dL [HIGH]), Triglycerides (160 mg/dL [HIGH]), LDL Cholesterol (Calculated) (135 mg/dL [HIGH]).",
    "formatted_prompt_context": "# CLINICAL LABORATORY REPORT SUMMARY\n- **Facility:** CityCare Diagnostics...",
    "search_queries": [
      "Fasting Blood Glucose elevated 108 mg/dL reference 70.0 - 99.0 causes and clinical significance",
      "Estimated GFR (eGFR) low 58.0 mL/min/1.73m2 reference > 60.0 deficiency diagnosis guidelines",
      "Alanine Aminotransferase (ALT / SGPT) elevated 54 U/L reference 7.0 - 45.0 causes and clinical significance",
      "Total Cholesterol elevated 215 mg/dL reference < 200.0 causes and clinical significance"
    ],
    "focus_areas": [
      "Fasting Blood Glucose (High) - Endocrine & Metabolic",
      "Estimated GFR (eGFR) (Low) - Renal System",
      "Alanine Aminotransferase (ALT / SGPT) (High) - Hepatic (Liver)"
    ],
    "text_chunks": [
      {
        "chunk_id": "chunk_overview_8deb3c",
        "category": "Report Overview",
        "title": "Report Overview - CityCare Diagnostics",
        "text": "Laboratory diagnostic report for 42-year-old Male...",
        "metadata": {
          "lab_name": "CityCare Diagnostics",
          "report_date": "2026-09-18",
          "total_tests": 34,
          "abnormal_count": 7
        }
      },
      {
        "chunk_id": "chunk_panel_ce6a74",
        "category": "Metabolic & Glucose",
        "title": "Metabolic & Glucose Panel Results",
        "text": "Clinical Panel: Metabolic & Glucose\nTotal Tests: 1...",
        "metadata": {
          "panel": "Metabolic & Glucose",
          "has_abnormals": true,
          "abnormal_markers": ["Fasting Blood Glucose"]
        }
      }
    ]
  }
}
```

---

## 🚀 Getting Started

### 1. Requirements & Installation
Ensure Python 3.10+ is installed:

```bash
cd backend
pip install -r requirements.txt
```

### 2. Start the FastAPI Development Server
```bash
uvicorn app.main:app --reload --port 8000
```
- API Base URL: `http://localhost:8000`
- Interactive Swagger UI: `http://localhost:8000/docs`
- Interactive ReDoc: `http://localhost:8000/redoc`

### 3. Run Automated Tests
```bash
# Run unit tests on PDF extraction pipeline
python tests/test_extraction.py

# Run FastAPI endpoint integration test
python tests/test_api_server.py
```

---

## 📡 API Endpoints

### 1. Upload & Extract PDF
- **Endpoint:** `POST /api/extract`
- **Content-Type:** `multipart/form-data`
- **cURL Example:**
```bash
curl -X POST "http://localhost:8000/api/extract" \
  -H "accept: application/json" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@tests/sample_blood_report.pdf"
```

### 2. Extract from Raw Text
- **Endpoint:** `POST /api/extract/raw-text`
- **Content-Type:** `application/json`
- **Body:** `{"text": "Hemoglobin 14.2 g/dL 13.5 - 17.5\nGlucose 108 mg/dL 70 - 99"}`

### 3. Service Health Check
- **Endpoint:** `GET /api/health`

---

## 🤖 Downstream RAG & LLM Integration Example

### Using Directly in System Prompts (Zero-Latency Context)
```python
import requests

# 1. Extract report
with open("patient_report.pdf", "rb") as f:
    response = requests.post("http://localhost:8000/api/extract", files={"file": f})
data = response.json()

# 2. Inject pre-formatted markdown tables directly into your LLM prompt
system_prompt = f"""You are a licensed clinical AI consultant. 
You are reviewing the patient's verified laboratory results:

{data['rag_context']['formatted_prompt_context']}

Instructions:
- Provide patient-friendly explanations for all flagged biomarkers.
- Recommend lifestyle or dietary considerations where applicable.
- Emphasize consulting the ordering physician for diagnostic follow-up.
"""
```

### Ingestion into Vector Databases (Chroma / Pinecone / LangChain)
```python
from langchain_core.documents import Document
from langchain_community.vectorstores import Chroma
from langchain_openai import OpenAIEmbeddings

# Convert text_chunks to vector documents
documents = [
    Document(
        page_content=chunk["text"],
        metadata={
            "report_id": data["report_id"],
            "category": chunk["category"],
            "title": chunk["title"],
            **chunk["metadata"]
        }
    )
    for chunk in data["rag_context"]["text_chunks"]
]

# Ingest into vector store
vectorstore = Chroma.from_documents(documents, OpenAIEmbeddings())
```

---

## 🏛️ Directory Structure
```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py                     # FastAPI application & endpoints
│   ├── schemas/
│   │   ├── __init__.py
│   │   ├── report.py               # Canonical report response schemas
│   │   └── chat.py                 # Grounded chat schemas
│   ├── services/
│   │   ├── __init__.py
│   │   ├── chat_service.py         # Grounded clinical chatbot engine
│   │   ├── coordinate_extractor.py # Geometric spatial table extraction
│   │   ├── extractor_pipeline.py   # Complete extraction orchestrator
│   │   ├── normalizer.py           # Deterministic range & clinical status validator
│   │   ├── parser.py               # Table & regex clinical parser
│   │   ├── pdf_extractor.py        # PDF parser & text extractor
│   │   └── validator.py            # Extraction quality & completeness validator
│   └── utils/
│       ├── __init__.py
│       └── reference_ranges.py     # Universal reference catalog fallback
├── tests/
│   ├── fixtures/
│   │   ├── 1724_fid.pdf            # Labcorp CD4/CD8 canonical regression PDF
│   │   ├── ARPIT (1).pdf           # Redpath Diagnostics canonical regression PDF
│   │   ├── sterling-accuris-pathology-sample-report-unlocked.pdf # Sterling Accuris regression PDF
│   │   ├── sample_blood_report.pdf # Synthetic multi-panel test lab report
│   │   ├── redpath_arpit_blood_report.pdf # Synthetic Redpath test lab report
│   │   ├── generate_sample_pdf.py  # Fixture generator for sample report
│   │   └── generate_redpath_pdf.py # Fixture generator for Redpath report
│   ├── test_api_server.py          # API endpoint integration tests
│   ├── test_arpit_regression.py    # 70-test ARPIT regression suite
│   ├── test_chat_api.py            # Chatbot grounding & citation API tests
│   ├── test_extraction.py          # Extraction unit tests
│   ├── test_labcorp_1724_regression.py # 26-test Labcorp 1724 canonical suite
│   ├── test_redpath_extraction.py  # Redpath regression test
│   ├── test_sterling_regression.py # 84-test Sterling Accuris regression suite
│   └── test_universal_arbitrary_report.py # Arbitrary international lab report tests
├── .gitignore
├── pyproject.toml                  # Pytest configuration
├── requirements.txt                # Python dependencies
└── README.md                       # Documentation & schema guide
```
