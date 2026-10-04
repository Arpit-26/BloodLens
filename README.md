# VeriLab — AI-Assisted Blood & Lab Report Explainer

**VeriLab** is a privacy-first AI-assisted blood/laboratory report explainer frontend built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**.

Primary positioning: **"Understand your lab results."**  
Supporting message: **"Clear explanations, grounded in your report and trusted medical sources."**

---

## 🔬 Core Product Principle & Philosophy

- **"Upload your report and understand it."**
- Single-page utility/tool at `/` with zero distracting marketing fluff, blogs, or generic chatbot wrappers.
- Calm, trustworthy, editorial health-tech visual design system adhering to WCAG accessibility guidelines.
- **Important Medical UI Rule**: The frontend strictly never implies a medical diagnosis. Statuses are clearly categorized as *Within range*, *Low*, *High*, or *Unable to determine* based on the report's printed reference intervals.

---

## 🛠 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS with custom editorial design tokens
- **Icons**: Lucide React
- **Component Architecture**: Modular, accessible React components

---

## 🔄 The 4 Main Application States

1. **State 1 — Empty / Upload**:
   - Clean brand identity: "VeriLab — Understand your lab results."
   - Large drag-and-drop dropzone supporting PDF uploads with native file picker fallback.
   - Quick **"Try sample report"** button for instant 1-click evaluation of a full comprehensive blood panel.
   - Edge-case error simulation triggers (invalid file type, oversized file, unreadable scan, extraction failure).
   - Minimal educational privacy & safety notice.

2. **State 2 — File Selected**:
   - Selected-file card displaying document name, size, PDF badge, and "Ready to analyze" status.
   - Primary CTA: **"Analyze report"** and secondary **"Choose another file"**.

3. **State 3 — Analyzing Pipeline**:
   - Intelligent multi-stage document processing pipeline:
     1. *Reading report*
     2. *Extracting laboratory values*
     3. *Verifying reference intervals*
     4. *Grounding evidence & explanations*
     5. *Synthesizing report summary*
   - Real-time progress bar and step indicators without pseudo-technical jargon.

4. **State 4 — Results & Medical Grounding**:
   - **Report Overview Header**: Lab identity (CityCare Diagnostics), specimen date, compact counts (Total, Within range, High, Low).
   - **Report at a Glance Summary**: Executive synthesis with required clinical nuance disclaimer (*"An out-of-range result does not necessarily mean you have a medical condition"*).
   - **Interactive Results List**:
     - Status badges (*Within range*, *Low*, *High*) with calm, accessible color tokens.
     - Intuitive visual range indicator bar showing where values sit relative to reference intervals.
     - Search by test name and filter tabs (*All*, *Out of range*, *Within range*, *Panel Category*).
     - Inline item expansion without page navigation.
     - Expanded details include: *Your result*, *Report reference range*, *What this test measures*, *What this result means*, *Why it may matter*, *What to discuss with a healthcare professional*, and peer-reviewed citation cards.
   - **Ask About Your Report (Inline RAG Interface)**:
     - Suggested question chips (*"Why is my ALT high?"*, *"What do these results mean?"*, *"Which results should I discuss with my doctor?"*, *"Explain my CBC simply."*).
     - Custom input field with grounded answers separating *Explanation*, *Evidence & Medical Sources*, and *Important Limitation*.
     - Interactive follow-up question chips.
   - **Longitudinal Comparison Placeholder**: Modal previewing trend comparison over time.
   - **Analyze Another Report**: Seamless reset back to upload state.

---

## 🔌 API Abstraction (FastAPI Ready)

All API calls are decoupled behind `src/lib/api/`:
- `lib/api/report.ts`:
  - `uploadReport(file: File)`
  - `analyzeReport(fileId: string, onProgress?: (stage) => void)`
  - `getReport(reportId: string)`
- `lib/api/chat.ts`:
  - `askReportQuestion(reportId: string, question: string, activeResultId?: string)`

When the Python/FastAPI backend is ready, simply replace the mock resolutions with endpoints such as `POST /api/reports/upload`, `POST /api/reports/{id}/analyze`, and `POST /api/reports/{id}/chat`.

---

## 🚀 Running Locally

```bash
# Install dependencies
npm install

# Build for production
npm run build

# Start production server
npm run start -p 3000

# Or start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
