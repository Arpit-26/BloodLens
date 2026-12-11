"use client";

import React, { useState } from "react";
import Link from "next/link";

export function HomeSections() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const faqs = [
    {
      q: "What does a standard blood test panel show?",
      a: "A routine blood workup typically combines a Complete Blood Count (CBC) and a Comprehensive Metabolic Panel (CMP). Together, they assess cellular population counts (red cells, white cells, platelets), kidney filtration (BUN, Creatinine, eGFR), liver metabolism (ALT, AST, Bilirubin), electrolytes, and baseline blood sugar.",
    },
    {
      q: "Why do reference ranges differ between different diagnostic labs?",
      a: "Diagnostic laboratories utilize specific automated analyzers, proprietary assay reagents, and reference demographic pools. Consequently, what Labcorp defines as standard may differ slightly from Quest Diagnostics or regional hospital systems. BloodLens strictly evaluates your biomarkers against the specific printed intervals of your test provider.",
    },
    {
      q: 'What does an "abnormal" or out-of-range lab result actually mean?',
      a: "Reference ranges are statistically calibrated around approximately 95% of a healthy test cohort. This means 5% of healthy individuals naturally test slightly outside these standard boundaries without having a disease. Temporary factors like hydration, meal timing, acute stress, or rigorous physical training frequently cause harmless numerical variations.",
    },
  ];

  return (
    <div className="w-full flex flex-col">
      {/* 1. Operational Workflow Section */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-gutter py-space-xl w-full">
        <div className="flex flex-col items-center text-center mb-space-xl max-w-2xl mx-auto">
          <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-semibold mb-space-xs">
            Operational Workflow
          </span>
          <h2 className="font-headline-lg text-headline-lg font-bold text-on-surface mb-space-xs">
            How BloodLens transforms complex lab data
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            As a free online blood report analyzing tool, BloodLens turns confusing laboratory
            abbreviations into four clear steps before your physician consultation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-space-md">
          {/* Step 1 */}
          <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col relative border border-outline-variant/20 hover:shadow-md transition-shadow">
            <div className="text-secondary/40 font-headline-xl font-bold mb-space-xs">01</div>
            <div className="flex items-center gap-space-xs mb-space-xs">
              <span className="material-symbols-outlined text-secondary text-[22px]">
                file_upload
              </span>
              <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                Secure Upload
              </h3>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Upload any standard text-based lab PDF from Quest, Labcorp, Sterling Accuris,
              RedPath, or hospital portals.
            </p>
          </div>

          {/* Step 2 */}
          <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col relative border border-outline-variant/20 hover:shadow-md transition-shadow">
            <div className="text-secondary/40 font-headline-xl font-bold mb-space-xs">02</div>
            <div className="flex items-center gap-space-xs mb-space-xs">
              <span className="material-symbols-outlined text-secondary text-[22px]">
                troubleshoot
              </span>
              <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                Coordinate Extraction
              </h3>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Our parser extracts discrete biomarker metrics, units of measurement, and
              vendor-specific reference intervals directly from the PDF layout.
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col relative border border-outline-variant/20 hover:shadow-md transition-shadow">
            <div className="text-secondary/40 font-headline-xl font-bold mb-space-xs">03</div>
            <div className="flex items-center gap-space-xs mb-space-xs">
              <span className="material-symbols-outlined text-secondary text-[22px]">
                auto_stories
              </span>
              <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                Bound Verification
              </h3>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Patient values are mathematically verified against printed reference boundaries
              before contextual synthesis.
            </p>
          </div>

          {/* Step 4 */}
          <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col relative border border-outline-variant/20 hover:shadow-md transition-shadow">
            <div className="text-secondary/40 font-headline-xl font-bold mb-space-xs">04</div>
            <div className="flex items-center gap-space-xs mb-space-xs">
              <span className="material-symbols-outlined text-primary text-[22px]">verified</span>
              <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                Grounded Synthesis
              </h3>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Results are synthesized into plain-English clinical summaries with citations and
              tailored doctor discussion questions.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Clinical Rigor Section */}
      <section className="bg-surface-container-low py-space-xl w-full border-y border-surface-container-high">
        <div className="max-w-7xl mx-auto px-gutter">
          <div className="flex flex-col items-center text-center mb-space-xl max-w-2xl mx-auto">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-semibold mb-space-xs">
              Clinical Rigor
            </span>
            <h2 className="font-headline-lg text-headline-lg font-bold text-on-surface mb-space-xs">
              Engineered for clinical truth, not panic
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Why healthcare providers and thoughtful patients rely on BloodLens for interpreting
              complex laboratory records.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
            {/* Card 1 */}
            <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col border border-outline-variant/20 hover:shadow-md transition-all">
              <div className="w-12 h-12 rounded-lg bg-secondary-container flex items-center justify-center text-primary mb-space-md">
                <span className="material-symbols-outlined text-[26px]">contract</span>
              </div>
              <h3 className="font-headline-md text-headline-md font-semibold text-on-surface mb-space-xs">
                Your report first
              </h3>
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                Generic internet queries show worst-case diagnoses. BloodLens constrains every
                response to the precise reference ranges and values physically printed on your
                document.
              </p>
            </div>

            {/* Card 2 */}
            <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col border border-outline-variant/20 hover:shadow-md transition-all">
              <div className="w-12 h-12 rounded-lg bg-secondary-container flex items-center justify-center text-primary mb-space-md">
                <span className="material-symbols-outlined text-[26px]">menu_book</span>
              </div>
              <h3 className="font-headline-md text-headline-md font-semibold text-on-surface mb-space-xs">
                Evidence-backed explanations
              </h3>
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                Every explanation links directly to institutional repositories including
                MedlinePlus, the National Institutes of Health, and medical specialty societies.
              </p>
            </div>

            {/* Card 3 */}
            <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col border border-outline-variant/20 hover:shadow-md transition-all">
              <div className="w-12 h-12 rounded-lg bg-secondary-container flex items-center justify-center text-primary mb-space-md">
                <span className="material-symbols-outlined text-[26px]">health_and_safety</span>
              </div>
              <h3 className="font-headline-md text-headline-md font-semibold text-on-surface mb-space-xs">
                Plain language with context
              </h3>
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                Understand what biomarkers actually measure—like metabolic liver enzymes or renal
                filtration—without getting lost in dense medical acronyms.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Strict Data Sanitation & Privacy Section */}
      <section className="max-w-7xl mx-auto px-gutter py-space-xl w-full">
        <div className="bg-surface-container-lowest p-space-lg md:p-space-xl rounded-xl shadow-sm border border-outline-variant/30">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-center">
            {/* Left Column: Data Philosophy */}
            <div className="lg:col-span-7 space-y-space-md">
              <div className="inline-flex items-center gap-space-xs px-space-sm py-1 rounded-full bg-secondary-container text-on-secondary-fixed">
                <span className="material-symbols-outlined text-[14px]">shield</span>
                <span className="font-label-sm text-label-sm uppercase font-semibold">
                  Strict Data Sanitation
                </span>
              </div>
              <h2 className="font-headline-lg text-headline-lg font-bold text-on-surface">
                Your health information deserves absolute care.
              </h2>
              <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed">
                Health records are sensitive. BloodLens processes uploaded reports during your
                active session without requiring user accounts or sign-ups.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md pt-space-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-space-xs text-on-surface font-semibold font-headline-sm text-headline-sm">
                    <span className="material-symbols-outlined text-primary text-[20px]">
                      memory
                    </span>
                    <span>In-Memory Session Scope</span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Reports are parsed in server memory during your session so you can inspect
                    results and ask report-grounded questions immediately.
                  </p>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-space-xs text-on-surface font-semibold font-headline-sm text-headline-sm">
                    <span className="material-symbols-outlined text-primary text-[20px]">
                      no_accounts
                    </span>
                    <span>No Account Required</span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Upload a lab PDF and review clear, source-backed explanations without creating
                    a login or personal profile.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Security Panel Box */}
            <div className="lg:col-span-5 bg-surface-container-low p-space-lg rounded-xl border border-surface-container-high">
              <div className="flex items-center gap-space-sm pb-space-sm border-b border-surface-container-high">
                <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[20px]">lock</span>
                </div>
                <div>
                  <h4 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                    Privacy &amp; Safety Safeguards
                  </h4>
                  <span className="font-label-sm text-label-sm text-primary font-semibold">
                    BUILT-IN DESIGN
                  </span>
                </div>
              </div>
              <ul className="space-y-space-xs py-space-sm font-body-sm text-body-sm text-on-surface-variant">
                <li className="flex items-center gap-space-xs">
                  <span className="material-symbols-outlined text-surface-tint text-[18px]">
                    check_circle
                  </span>
                  <span>No account or sign-up required</span>
                </li>
                <li className="flex items-center gap-space-xs">
                  <span className="material-symbols-outlined text-surface-tint text-[18px]">
                    check_circle
                  </span>
                  <span>Deterministic reference-range classification</span>
                </li>
                <li className="flex items-center gap-space-xs">
                  <span className="material-symbols-outlined text-surface-tint text-[18px]">
                    check_circle
                  </span>
                  <span>No LLM training on uploaded patient reports</span>
                </li>
                <li className="flex items-center gap-space-xs">
                  <span className="material-symbols-outlined text-surface-tint text-[18px]">
                    check_circle
                  </span>
                  <span>Strict non-diagnostic safety boundary</span>
                </li>
              </ul>
              <div className="pt-space-xs text-xs text-secondary font-medium border-t border-surface-container-high">
                Need verification?{" "}
                <Link href="/about#how-it-works" className="text-primary underline">
                  Review our architecture pipeline →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Frequently Asked Diagnostic Questions Section */}
      <section className="max-w-4xl mx-auto px-gutter pb-space-xl w-full">
        <div className="text-center mb-space-lg">
          <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-semibold mb-space-xs">
            Clinical Education
          </span>
          <h2 className="font-headline-lg text-headline-lg font-bold text-on-surface">
            Frequently asked diagnostic questions
          </h2>
        </div>

        <div className="space-y-space-sm">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm border border-outline-variant/20 transition-all"
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(idx)}
                  className="w-full flex items-center justify-between text-left font-headline-sm text-headline-sm font-semibold text-on-surface focus:outline-none"
                >
                  <span>{faq.q}</span>
                  <span
                    className={`material-symbols-outlined text-secondary transition-transform duration-200 ${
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

        <div className="text-center mt-space-lg">
          <Link
            href="/features"
            className="inline-flex items-center gap-1 text-primary font-label-md text-label-md font-semibold hover:underline"
          >
            <span>Explore all features & clinical specifications</span>
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
