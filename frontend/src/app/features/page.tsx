"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function FeaturesPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const faqs = [
    {
      q: "Why do laboratory reference ranges differ across Quest, Labcorp, and hospital facilities?",
      a: "Diagnostic laboratories utilize differing analytical instruments, reagent chemistries, and calibration standardizations (such as Roche Cobas, Abbott Architect, or Siemens Atellica). Additionally, clinical reference intervals are derived from verified healthy reference cohorts evaluated by each specific facility. BloodLens extracts the exact printed reference interval from your unique report rather than applying arbitrary global population averages, preventing false flags.",
    },
    {
      q: "Which laboratory panels and diagnostic tests does BloodLens support?",
      a: "BloodLens comprehensively parses all standard clinical chemistry and hematology tests, including: Complete Blood Count (CBC with differential), Comprehensive Metabolic Panel (CMP), Basic Metabolic Panel (BMP), Full Lipid Profile (Total Cholesterol, HDL, LDL, Triglycerides, Non-HDL), Thyroid Functional Panels (TSH, Free T3, Free T4), Complete Urinalysis, Glycemic Panels (HbA1c, Fasting Glucose, C-Peptide), Vitamin & Micronutrient Panels (25-OH Vitamin D, Ferritin, B12, Folate), and standard Iron Studies.",
    },
    {
      q: "Does BloodLens diagnose medical conditions or recommend drug doses?",
      a: "No. BloodLens strictly enforces a deterministic non-diagnostic boundary. The system will never declare that you have a disease, nor will it suggest medication adjustments or prescriptive therapeutic courses. Instead, it provides educational contextualization of physiological mechanisms and synthesizes relevant questions tailored for your licensed medical practitioner.",
    },
    {
      q: "How is Protected Health Information (PHI) secured and processed?",
      a: "All documents are processed using AES-256 bit encryption in transit and at rest within HIPAA-compliant cloud architecture. By default, our zero-retention mode completely purges extracted telemetry and source images immediately upon completion of your browser session. No patient records are ever monetized, sold to third parties, or utilized to train external public language models.",
    },
    {
      q: "How does BloodLens prevent AI hallucinations in medical report synthesis?",
      a: "Traditional AI models generate language probabilistically without mathematical anchors. BloodLens uses a multi-tier pipeline: Stage 1 extracts numbers rigidly; Stage 2 applies deterministic code to evaluate [Value < Low] or [Value > High]; Stage 3 retrieves verified NIH/PubMed medical abstracts; and only Stage 4 utilizes an LLM strictly bounded by the hardcoded facts of Stages 1–3.",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-surface">
      <Navbar />

      <main className="flex-1 w-full">
        {/* Hero Section */}
        <section className="relative w-full max-w-7xl mx-auto px-gutter pt-space-xl pb-space-lg">
          <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-space-xs px-space-sm py-1 rounded-full bg-secondary-container text-on-secondary-fixed mb-space-sm">
              <span className="material-symbols-outlined text-[16px] text-primary">
                verified
              </span>
              <span className="font-label-sm text-label-sm uppercase tracking-wider font-semibold">
                Full Spectrum Diagnostic Transparency
              </span>
            </div>
            <h1 className="font-headline-xl text-headline-xl sm:text-[44px] sm:leading-[52px] font-bold text-on-surface tracking-tight mb-space-sm">
              A clearer way to understand lab reports.
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed mb-space-md max-w-2xl">
              Engineered for patient clarity and clinical rigor, without artificial intelligence
              hallucinations or speculative diagnoses.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-space-sm">
              <Link
                href="/#analyzer-workbench"
                className="inline-flex items-center justify-center gap-2 h-11 px-space-lg bg-primary-container hover:bg-primary text-on-primary font-label-md text-label-md font-medium rounded-lg shadow-sm transition-all"
              >
                <span className="material-symbols-outlined text-[18px]">upload_file</span>
                <span>Upload Lab Report</span>
              </Link>
              <a
                href="#validation"
                className="inline-flex items-center justify-center gap-1.5 h-11 px-space-lg bg-surface-container hover:bg-surface-container-high text-on-surface font-label-md text-label-md font-medium rounded-lg transition-colors"
              >
                <span>Explore Architecture</span>
                <span className="material-symbols-outlined text-[18px]">arrow_downward</span>
              </a>
            </div>
          </div>
        </section>

        {/* Section 1: Multi-Panel Extraction & Reference-Aware Calibration */}
        <section className="max-w-7xl mx-auto px-gutter py-space-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
            {/* Feature 1: Intelligent Multi-Panel Extraction */}
            <div className="lg:col-span-7 flex flex-col justify-between bg-surface-container-lowest p-space-lg rounded-xl shadow-sm border border-outline-variant/20">
              <div className="flex flex-col gap-space-sm mb-space-md">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-semibold">
                    01 / Ingestion
                  </span>
                  <span className="px-space-sm py-0.5 rounded bg-surface-container text-secondary font-label-sm text-label-sm">
                    OCR Kernel v2.4
                  </span>
                </div>
                <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold">
                  Intelligent Multi-Panel Extraction
                </h2>
                <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                  Identifies discrete lab tests, numerical outputs, metric units, and
                  laboratory-specific reference ranges from multi-page PDFs and photographed paper
                  sheets without human transcription delay.
                </p>
              </div>

              {/* Extraction Preview UI */}
              <div className="bg-surface-container-low p-space-md rounded-lg flex flex-col gap-space-xs">
                <div className="flex items-center justify-between border-b border-surface-container-high pb-2">
                  <span className="font-label-sm text-label-sm text-secondary uppercase font-semibold">
                    Extracted Panel Schema
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-primary font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                    Complete Blood Count (CBC)
                  </span>
                </div>
                <div className="grid grid-cols-3 text-xs font-semibold text-secondary py-1 border-b border-surface-container">
                  <span>Biomarker</span>
                  <span className="text-center">Observed</span>
                  <span className="text-right">Reference Range</span>
                </div>
                <div className="space-y-1.5 pt-1 text-xs">
                  <div className="grid grid-cols-3 items-center py-1">
                    <span className="font-medium text-on-surface">Hemoglobin</span>
                    <span className="text-center font-mono font-semibold text-on-surface">
                      14.2 g/dL
                    </span>
                    <span className="text-right text-secondary">13.5 - 17.5 g/dL</span>
                  </div>
                  <div className="grid grid-cols-3 items-center py-1 bg-surface-container-lowest/80 px-1 rounded">
                    <span className="font-medium text-on-surface">Platelet Count</span>
                    <span className="text-center font-mono font-semibold text-primary">
                      245 x10³/µL
                    </span>
                    <span className="text-right text-secondary">150 - 450 x10³/µL</span>
                  </div>
                  <div className="grid grid-cols-3 items-center py-1">
                    <span className="font-medium text-on-surface">White Blood Cell (WBC)</span>
                    <span className="text-center font-mono font-semibold text-on-surface">
                      6.8 x10³/µL
                    </span>
                    <span className="text-right text-secondary">4.0 - 11.0 x10³/µL</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Feature 2: Reference-Aware Calibration */}
            <div className="lg:col-span-5 flex flex-col justify-between bg-surface-container-lowest p-space-lg rounded-xl shadow-sm border border-outline-variant/20">
              <div className="flex flex-col gap-space-sm mb-space-md">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-semibold">
                    02 / Calibration
                  </span>
                  <span className="px-space-sm py-0.5 rounded bg-surface-container text-secondary font-label-sm text-label-sm">
                    Multi-Lab Standards
                  </span>
                </div>
                <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold">
                  Reference-Aware Calibration
                </h2>
                <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                  Generic AI models apply arbitrary standard averages. BloodLens anchors every
                  diagnostic metric strictly to the physiological boundaries specified on your
                  facility’s report.
                </p>
              </div>

              {/* Labcorp vs Quest Comparison Visual */}
              <div className="bg-surface-container-low p-space-md rounded-lg flex flex-col gap-space-sm">
                <span className="font-label-sm text-label-sm text-secondary uppercase font-semibold">
                  Assay Variance Handling
                </span>
                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded bg-surface-container-lowest border border-surface-container-high">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-on-surface">Labcorp Assay Cohort</span>
                      <span className="text-[11px] font-mono text-secondary">Roche Cobas e801</span>
                    </div>
                    <div className="flex items-center justify-between text-secondary">
                      <span>Vitamin D (25-OH)</span>
                      <span className="font-mono font-semibold text-on-surface">30 - 100 ng/mL</span>
                    </div>
                  </div>
                  <div className="p-2.5 rounded bg-surface-container-lowest border border-surface-container-high">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-on-surface">Quest Diagnostics Cohort</span>
                      <span className="text-[11px] font-mono text-secondary">Siemens Centaur</span>
                    </div>
                    <div className="flex items-center justify-between text-secondary">
                      <span>Vitamin D (25-OH)</span>
                      <span className="font-mono font-semibold text-on-surface">20 - 50 ng/mL</span>
                    </div>
                  </div>
                </div>
                <p className="text-[11px] text-secondary mt-1">
                  A value of 21 pg/mL is normal on Labcorp’s assay but flagged differently elsewhere.
                  BloodLens prevents false flags by reading the document&apos;s explicit reference column.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Evidence-Grounded Explanations */}
        <section id="literature" className="w-full bg-surface-container-low py-space-xl border-y border-surface-container-high">
          <div className="max-w-7xl mx-auto px-gutter">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-center">
              {/* Left Column: Narrative */}
              <div className="lg:col-span-5 flex flex-col gap-space-sm">
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-semibold">
                  03 / Provenance
                </span>
                <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold">
                  Evidence-Grounded Explanations
                </h2>
                <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                  Every clinical synthesis statement generated by BloodLens is grounded directly in
                  curated medical repositories. You receive intelligible explanations backed by
                  peer-reviewed literature citations.
                </p>
                <div className="flex flex-col gap-space-sm mt-space-sm">
                  <div className="flex items-center gap-space-sm p-space-sm rounded bg-surface-container-lowest shadow-sm border border-outline-variant/20">
                    <span className="material-symbols-outlined text-primary text-[22px]">
                      library_books
                    </span>
                    <div className="flex flex-col">
                      <span className="font-label-md text-label-md font-semibold text-on-surface">
                        MedlinePlus • NIH
                      </span>
                      <span className="font-data-range text-data-range text-secondary">
                        Patient-facing diagnostic guides
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-space-sm p-space-sm rounded bg-surface-container-lowest shadow-sm border border-outline-variant/20">
                    <span className="material-symbols-outlined text-primary text-[22px]">
                      menu_book
                    </span>
                    <div className="flex flex-col">
                      <span className="font-label-md text-label-md font-semibold text-on-surface">
                        PubMed Central • Peer-Reviewed
                      </span>
                      <span className="font-data-range text-data-range text-secondary">
                        Consensus clinical guidelines & metadata
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-space-sm p-space-sm rounded bg-surface-container-lowest shadow-sm border border-outline-variant/20">
                    <span className="material-symbols-outlined text-primary text-[22px]">
                      biotech
                    </span>
                    <div className="flex flex-col">
                      <span className="font-label-md text-label-md font-semibold text-on-surface">
                        Association for Diagnostics & Laboratory Medicine (ADLM)
                      </span>
                      <span className="font-data-range text-data-range text-secondary">
                        Physiological standard intervals
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Grounded Clinical Synthesis Card */}
              <div className="lg:col-span-7 bg-surface-container-lowest p-space-lg rounded-xl shadow-sm border border-outline-variant/20 flex flex-col gap-space-md">
                <div className="flex items-center justify-between pb-space-xs border-b border-surface-container-high">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-[20px]">
                      article
                    </span>
                    <span className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                      Synthesis Output Example
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-fixed text-xs font-semibold">
                    100% Deterministic Grounding
                  </span>
                </div>

                <div className="p-space-md bg-secondary-container/20 rounded-lg border-l-4 border-primary">
                  <p className="font-body-md text-body-md text-on-surface leading-relaxed">
                    Your reported Fasting Blood Glucose is{" "}
                    <strong className="font-semibold text-on-surface">92 mg/dL</strong> and Glycated
                    Hemoglobin (HbA1c) is{" "}
                    <strong className="font-semibold text-on-surface">5.4%</strong>. In laboratory
                    medicine, these values reflect stable 90-day glycemic equilibrium within
                    recommended physiological parameters.
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface-container-lowest text-secondary border border-surface-container-high">
                      <span className="material-symbols-outlined text-[14px]">link</span>
                      ADA 2026 Standards of Care §2.3
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface-container-lowest text-secondary border border-surface-container-high">
                      <span className="material-symbols-outlined text-[14px]">link</span>
                      NIH MedlinePlus: Glucose Test
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-space-sm pt-space-xs text-xs text-secondary">
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-primary text-[18px]">
                      verified_user
                    </span>
                    <span>No ungrounded generative speculation</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-primary text-[18px]">
                      fact_check
                    </span>
                    <span>Direct page & line coordinate citations</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Contextual Inquiries & Longitudinal Trajectory */}
        <section className="max-w-7xl mx-auto px-gutter py-space-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
            {/* Feature 4: Interactive Contextual Inquiries */}
            <div className="lg:col-span-6 flex flex-col justify-between bg-surface-container-lowest p-space-lg rounded-xl shadow-sm border border-outline-variant/20" id="inquiry">
              <div className="flex flex-col gap-space-sm mb-space-md">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-semibold">
                    04 / Dialogue
                  </span>
                  <span className="px-space-sm py-0.5 rounded bg-surface-container text-secondary font-label-sm text-label-sm">
                    Context-Bound
                  </span>
                </div>
                <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold">
                  Contextual Inquiries
                </h2>
                <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                  Clarify complex biochemical abbreviations, physiological ratios, and clinical
                  units in plain English. Responses are strictly restrained to the verified
                  boundaries of your lab panel.
                </p>
              </div>

              {/* Simulated Dialogue Box */}
              <div className="bg-surface-container-low p-space-md rounded-lg flex flex-col gap-space-sm">
                <div className="self-end max-w-sm bg-primary-container text-on-primary p-3 rounded-lg shadow-sm">
                  <p className="font-body-sm text-body-sm">
                    Why is my Anion Gap flagged as normal if my Chloride is slightly low?
                  </p>
                </div>
                <div className="self-start max-w-md bg-surface-container-lowest text-on-surface p-3 rounded-lg shadow-sm flex flex-col gap-1.5 border border-surface-container-high">
                  <div className="flex items-center gap-1.5 text-primary">
                    <span className="material-symbols-outlined text-[16px]">clinical_notes</span>
                    <span className="font-label-sm text-label-sm font-semibold uppercase">
                      Retrieved Physiological Context
                    </span>
                  </div>
                  <p className="font-body-sm text-body-sm leading-relaxed text-on-surface">
                    The Serum Anion Gap evaluates unmeasured ions using the formula{" "}
                    <strong className="font-semibold text-on-surface">[Na⁺] − ([Cl⁻] + [HCO₃⁻])</strong>.
                    Because your serum Sodium was 140 mEq/L and Bicarbonate was 26 mEq/L, the
                    mathematical differential remains 12 mEq/L—solidly inside the reference
                    interval (4–12 mEq/L).
                  </p>
                  <div className="pt-1 flex items-center justify-between text-xs text-secondary border-t border-surface-container">
                    <span>Source: Tietz Textbook of Clinical Chemistry</span>
                    <span className="text-primary font-semibold cursor-pointer">Ask Follow-up</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Feature 5: Longitudinal Trajectory */}
            <div className="lg:col-span-6 flex flex-col justify-between bg-surface-container-lowest p-space-lg rounded-xl shadow-sm border border-outline-variant/20">
              <div className="flex flex-col gap-space-sm mb-space-md">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-semibold">
                    05 / Telemetry
                  </span>
                  <span className="px-space-sm py-0.5 rounded bg-surface-container text-secondary font-label-sm text-label-sm">
                    Longitudinal Vectors
                  </span>
                </div>
                <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold">
                  Longitudinal Trajectory
                </h2>
                <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                  Single snapshots rarely tell the whole story. BloodLens harmonizes multi-year lab
                  reports to plot trajectory vectors, highlighting whether metrics are stabilizing
                  or trending toward thresholds.
                </p>
              </div>

              {/* Trajectory Timeline Box */}
              <div className="bg-surface-container-low p-space-md rounded-lg flex flex-col gap-space-sm">
                <div className="flex items-center justify-between pb-1 border-b border-surface-container-high">
                  <span className="text-xs font-semibold text-secondary uppercase">
                    Biomarker: eGFR (Renal Function)
                  </span>
                  <span className="text-xs font-semibold text-primary">Stabilizing Vector</span>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between p-2 rounded bg-surface-container-lowest border border-surface-container-high">
                    <span className="text-secondary font-medium">May 2024</span>
                    <span className="font-mono font-semibold text-on-surface">82 mL/min/1.73m²</span>
                    <span className="text-xs px-2 py-0.5 rounded bg-status-normalBg text-status-normalText font-medium">Normal</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded bg-surface-container-lowest border border-surface-container-high">
                    <span className="text-secondary font-medium">Jan 2025</span>
                    <span className="font-mono font-semibold text-on-surface">86 mL/min/1.73m²</span>
                    <span className="text-xs px-2 py-0.5 rounded bg-status-normalBg text-status-normalText font-medium">Optimal</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded bg-surface-container-lowest border border-surface-container-high">
                    <span className="text-secondary font-medium">Sep 2026 (Current)</span>
                    <span className="font-mono font-semibold text-primary">91 mL/min/1.73m²</span>
                    <span className="text-xs px-2 py-0.5 rounded bg-status-normalBg text-status-normalText font-semibold">Improved (+11%)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Safety-First Deterministic Validation Pipeline */}
        <section id="validation" className="max-w-7xl mx-auto px-gutter py-space-xl">
          <div className="bg-surface-container-lowest p-space-lg md:p-space-xl rounded-xl shadow-sm border border-outline-variant/30 flex flex-col gap-space-lg">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md">
              <div className="flex flex-col gap-space-xs max-w-2xl">
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-semibold">
                  06 / Architecture
                </span>
                <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold">
                  Safety-First Deterministic Validation
                </h2>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  We isolate mathematical validation entirely from generative language models. The
                  multi-tier deterministic pipeline ensures zero diagnosis, zero hallucinated dosage
                  advice, and absolute factual reproducibility.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-space-sm py-1.5 rounded-lg bg-secondary-container text-on-secondary-fixed font-label-md text-label-md font-medium flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">shield</span>
                  Zero Clinical Diagnosis Policy
                </span>
              </div>
            </div>

            {/* Pipeline Stage Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
              {/* Stage 1 */}
              <div className="bg-surface-container-low p-space-md rounded-lg flex flex-col justify-between border border-surface-container-high">
                <div className="flex flex-col gap-space-xs">
                  <div className="flex items-center justify-between text-secondary">
                    <span className="font-label-sm text-label-sm uppercase font-semibold">
                      Stage 01
                    </span>
                    <span className="material-symbols-outlined text-primary text-[20px]">
                      file_download
                    </span>
                  </div>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                    Deterministic OCR
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Rigid coordinate extraction separates numerical values, units, and intervals
                    into an immutable schema.
                  </p>
                </div>
                <span className="font-data-range text-data-range text-secondary mt-space-md">
                  No LLM processing at this layer.
                </span>
              </div>

              {/* Stage 2 */}
              <div className="bg-surface-container-low p-space-md rounded-lg flex flex-col justify-between border border-surface-container-high">
                <div className="flex flex-col gap-space-xs">
                  <div className="flex items-center justify-between text-secondary">
                    <span className="font-label-sm text-label-sm uppercase font-semibold">
                      Stage 02
                    </span>
                    <span className="material-symbols-outlined text-primary text-[20px]">
                      calculate
                    </span>
                  </div>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                    Mathematical Boundary Check
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Calculates interval boundaries deterministically via mathematical logic: [Value
                    &lt; Low], [Value &gt; High].
                  </p>
                </div>
                <span className="font-data-range text-data-range text-secondary mt-space-md">
                  Guaranteed mathematical truth.
                </span>
              </div>

              {/* Stage 3 */}
              <div className="bg-surface-container-low p-space-md rounded-lg flex flex-col justify-between border border-surface-container-high">
                <div className="flex flex-col gap-space-xs">
                  <div className="flex items-center justify-between text-secondary">
                    <span className="font-label-sm text-label-sm uppercase font-semibold">
                      Stage 03
                    </span>
                    <span className="material-symbols-outlined text-primary text-[20px]">
                      manage_search
                    </span>
                  </div>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                    RAG Evidence Grounding
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Retrieves authoritative literature snippets matching discrete biomarker codes
                    from NIH/CDC indexes.
                  </p>
                </div>
                <span className="font-data-range text-data-range text-secondary mt-space-md">
                  Vetted clinical authorities only.
                </span>
              </div>

              {/* Stage 4 */}
              <div className="bg-surface-container-low p-space-md rounded-lg flex flex-col justify-between border border-surface-container-high">
                <div className="flex flex-col gap-space-xs">
                  <div className="flex items-center justify-between text-secondary">
                    <span className="font-label-sm text-label-sm uppercase font-semibold">
                      Stage 04
                    </span>
                    <span className="material-symbols-outlined text-primary text-[20px]">
                      auto_stories
                    </span>
                  </div>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                    Synthesized Narrative
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Outputs patient-accessible explanations strictly bounded by Stage 02 flags and
                    Stage 03 references.
                  </p>
                </div>
                <span className="font-data-range text-data-range text-secondary mt-space-md">
                  Zero hallucinations or speculative claims.
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Section 5: Built for thoughtful patients and clinician partners */}
        <section className="max-w-7xl mx-auto px-gutter py-space-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-center">
            <div className="lg:col-span-5 flex flex-col gap-space-sm">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-semibold">
                Diagnostic Clarity
              </span>
              <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold">
                Built for thoughtful patients and clinician partners.
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                BloodLens bridges the chasm between raw laboratory telemetry and patient understanding.
                By eliminating cryptic medical abbreviations and contextualizing flags against
                verified medical consensus, we prepare you for high-value dialogue with your
                physician.
              </p>
              <div className="pt-space-sm flex flex-col gap-space-xs">
                <div className="flex items-center gap-2 text-on-surface font-label-md text-label-md">
                  <span className="material-symbols-outlined text-primary text-[18px]">
                    check_circle
                  </span>
                  Formulated questions for your physician
                </div>
                <div className="flex items-center gap-2 text-on-surface font-label-md text-label-md">
                  <span className="material-symbols-outlined text-primary text-[18px]">
                    check_circle
                  </span>
                  Explanations of complex ratios (BUN/Creatinine, TC/HDL)
                </div>
                <div className="flex items-center gap-2 text-on-surface font-label-md text-label-md">
                  <span className="material-symbols-outlined text-primary text-[18px]">
                    check_circle
                  </span>
                  Multi-page batch report support
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-space-md">
              <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm border border-outline-variant/20 flex flex-col gap-space-xs">
                <span className="material-symbols-outlined text-primary text-[28px]">speed</span>
                <span className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                  Sub-Second Processing
                </span>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  High-speed OCR ingestion pipelines transform 10-page diagnostic packets into
                  categorized structured datasets in seconds.
                </p>
              </div>

              <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm border border-outline-variant/20 flex flex-col gap-space-xs">
                <span className="material-symbols-outlined text-primary text-[28px]">
                  lock_clock
                </span>
                <span className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                  Ephemeral Analysis
                </span>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Opt-in zero-retention mode completely purges extracted lab images immediately
                  following your interactive session.
                </p>
              </div>

              <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm border border-outline-variant/20 flex flex-col gap-space-xs">
                <span className="material-symbols-outlined text-primary text-[28px]">quiz</span>
                <span className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                  Physician Discussion Guides
                </span>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Automatically distills subtle out-of-range trends into 3-4 precise, clinically
                  grounded questions for your appointment.
                </p>
              </div>

              <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm border border-outline-variant/20 flex flex-col gap-space-xs">
                <span className="material-symbols-outlined text-primary text-[28px]">
                  balance
                </span>
                <span className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                  Unit Normalization
                </span>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Aligns disparate unit representations (e.g. nmol/L vs ng/mL) seamlessly so your
                  longitudinal curves remain mathematically coherent.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 6: Frequently Asked Questions */}
        <section className="w-full bg-surface-container-low py-space-xl border-t border-surface-container-high">
          <div className="max-w-4xl mx-auto px-gutter flex flex-col gap-space-lg">
            <div className="flex flex-col gap-space-xs text-center max-w-2xl mx-auto">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-semibold">
                Clinical &amp; System FAQ
              </span>
              <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold">
                Frequently Asked Questions
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Detailed answers on reference interval extraction, clinical guidelines, supported
                assay panels, and patient data confidentiality.
              </p>
            </div>

            <div className="flex flex-col gap-space-sm">
              {faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={idx}
                    className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm border border-outline-variant/20 transition-all"
                  >
                    <button
                      type="button"
                      onClick={() => toggleFaq(idx)}
                      className="w-full flex items-center justify-between text-left focus:outline-none"
                    >
                      <span className="font-headline-sm text-headline-sm text-on-surface font-semibold pr-4">
                        {faq.q}
                      </span>
                      <span
                        className={`material-symbols-outlined text-secondary transition-transform duration-200 shrink-0 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      >
                        expand_more
                      </span>
                    </button>
                    {isOpen && (
                      <div className="mt-space-sm pt-space-sm border-t border-surface-container font-body-md text-body-md text-on-surface-variant leading-relaxed animate-fade-in">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 7: Transform Your Lab Paperwork CTA */}
        <section className="max-w-7xl mx-auto px-gutter py-space-xl">
          <div className="bg-primary text-on-primary p-space-lg md:p-space-xl rounded-xl shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-space-lg relative overflow-hidden">
            <div className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full bg-surface-tint opacity-30 blur-2xl pointer-events-none" />
            <div className="flex flex-col gap-space-xs max-w-xl z-10">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary-fixed font-semibold">
                Ready for clarity?
              </span>
              <h2 className="font-headline-lg text-headline-lg text-on-primary font-bold">
                Transform your lab paperwork into structured clinical intelligence.
              </h2>
              <p className="font-body-md text-body-md text-on-primary-container leading-relaxed">
                Upload any Quest, Labcorp, or hospital health report. Free analysis with complete
                HIPAA privacy protections.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-space-sm z-10 w-full md:w-auto">
              <Link
                href="/#analyzer-workbench"
                className="w-full sm:w-auto inline-flex items-center justify-center h-11 px-space-lg bg-surface-container-lowest text-primary hover:bg-white font-label-md text-label-md font-semibold rounded-lg shadow-sm transition-colors"
              >
                Upload Lab PDF
              </Link>
              <Link
                href="/about#how-it-works"
                className="w-full sm:w-auto inline-flex items-center justify-center h-11 px-space-lg border border-primary-fixed/40 text-on-primary hover:bg-white/10 font-label-md text-label-md font-medium rounded-lg transition-colors"
              >
                View Methodology
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
