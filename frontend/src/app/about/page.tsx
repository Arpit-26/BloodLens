"use client";

import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function AboutPage() {
  const pipelinePhases = [
    {
      phase: "Phase 01",
      icon: "file_upload",
      title: "Document Ingestion",
      desc: "Files are ingested via ephemeral RAM buffers or client-side execution. Zero persistent image caching without explicit consent.",
      badge: "Ephemeral / Zero Retention",
    },
    {
      phase: "Phase 02",
      icon: "troubleshoot",
      title: "Extraction & OCR",
      desc: "Multi-pass optical character parsing isolates metric numbers, analytical units (e.g., mmol/L, pg/mL), and vendor-specific intervals.",
      badge: "Deterministic Coordinate Mapping",
    },
    {
      phase: "Phase 03",
      icon: "verified_user",
      title: "Deterministic Bounds",
      desc: "Strict mathematical check. Numerical results are evaluated solely against hard-coded clinical ranges, not probabilistic inference.",
      badge: "Locked Reference Flags",
    },
    {
      phase: "Phase 04",
      icon: "library_books",
      title: "Evidence Retrieval",
      desc: "Targeted semantic vector retrieval extracts curated entries from MedlinePlus, NIH, and peer-reviewed clinical summaries.",
      badge: "Vetted Literature Repositories",
    },
    {
      phase: "Phase 05",
      icon: "menu_book",
      title: "Plain-Language Synthesis",
      desc: "Natural language models compose clear, non-alarmist explanations, constrained exclusively to the retrieved medical evidence.",
      badge: "Context-Restrained Generation",
    },
    {
      phase: "Phase 06",
      icon: "link",
      title: "Transparent Citation",
      desc: "Every sentence maps to verified clinical links and reference guidelines, providing the patient and their physician full provenance.",
      badge: "Auditable Lineage",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-surface">
      <Navbar />

      <main className="flex-1 w-full">
        {/* Section 0: Hero Section */}
        <section className="relative w-full overflow-hidden bg-surface-container-low px-gutter py-space-xl border-b border-surface-container-high">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-center">
              {/* Left Column: Narrative */}
              <div className="lg:col-span-7 flex flex-col gap-space-md">
                <div className="inline-flex items-center gap-space-xs self-start px-space-sm py-1 bg-surface-container rounded-full text-secondary">
                  <span className="material-symbols-outlined text-[16px] text-primary-container">
                    science
                  </span>
                  <span className="font-label-sm text-label-sm uppercase tracking-wider font-semibold text-on-surface-variant">
                    Clinical Transparency • System Architecture
                  </span>
                </div>
                <h1 className="font-headline-xl text-headline-xl sm:text-[44px] sm:leading-[52px] font-bold text-on-surface tracking-tight">
                  Making laboratory reports easier to understand.
                </h1>
                <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed">
                  Millions of patients receive blood test results every day, often left with dense
                  medical terminology, cryptic abbreviations, and arbitrary reference ranges that
                  create unnecessary anxiety. BloodLens was created to bridge the gap between complex
                  clinical data and patient understanding.
                </p>
                <div className="flex items-center gap-space-sm pt-space-xs">
                  <a
                    href="#how-it-works"
                    className="inline-flex items-center justify-center gap-1.5 h-11 px-space-lg bg-primary-container text-on-primary font-label-md text-label-md font-medium rounded-lg shadow-sm hover:bg-primary transition-colors"
                  >
                    <span>Inspect Our System Pipeline</span>
                    <span className="material-symbols-outlined text-[18px]">arrow_downward</span>
                  </a>
                </div>
              </div>

              {/* Right Column: Hero Visual Biomarker Kernel */}
              <div className="lg:col-span-5">
                <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-md border border-outline-variant/30 flex flex-col gap-space-md">
                  <div className="flex items-center justify-between pb-space-xs border-b border-surface-container-high">
                    <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-semibold">
                      Diagnostic Parsing Kernel
                    </span>
                    <span className="px-2 py-0.5 rounded bg-secondary-container text-on-secondary-fixed font-label-sm text-label-sm font-semibold">
                      v2.4.1 Validated
                    </span>
                  </div>
                  <div className="flex flex-col gap-space-xs">
                    <div className="flex items-baseline justify-between">
                      <span className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                        Serum Ferritin
                      </span>
                      <span className="font-data-metric text-data-metric text-primary font-semibold font-mono">
                        18 ng/mL
                      </span>
                    </div>
                    <span className="font-data-range text-data-range text-secondary">
                      Printed Reference Interval: 12 - 150 ng/mL
                    </span>
                  </div>
                  {/* Range visual */}
                  <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden relative">
                    <div className="bg-secondary-container h-full w-full" />
                    <div
                      className="absolute top-0 bottom-0 w-2.5 bg-primary rounded-full shadow-sm"
                      style={{ left: "20%" }}
                    />
                  </div>
                  <div className="p-space-sm bg-surface-container-low rounded-lg text-xs leading-relaxed text-on-surface-variant">
                    <span className="font-semibold text-on-surface">Physiological Context:</span> Standard
                    ranges are generalized across demographic bands. A value of 18 ng/mL signals lower
                    iron reserves before anemia manifests, providing actionable focus for primary
                    dietary discussion.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 1: The Problem with Modern Lab Delivery */}
        <section className="w-full px-gutter py-space-xl bg-surface">
          <div className="max-w-7xl mx-auto flex flex-col gap-space-xl">
            <div className="flex flex-col gap-space-xs max-w-3xl">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-semibold">
                The Diagnostic Deficit
              </span>
              <h2 className="font-headline-lg text-headline-lg font-bold text-on-surface tracking-tight">
                The Problem with Modern Lab Delivery
              </h2>
              <p className="font-body-lg text-body-lg text-on-surface-variant">
                Electronic medical record portals democratized access to data, but failed to
                democratize understanding. Patients are handed raw numeric values stripped of
                physiological meaning.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-space-lg">
              {/* Problem Card 1 */}
              <div className="p-space-lg bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/20 flex flex-col gap-space-md">
                <div className="w-12 h-12 rounded-lg bg-surface-container flex items-center justify-center text-primary-container">
                  <span className="material-symbols-outlined text-[24px]">terminal</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-semibold">
                    Symptom of the System
                  </span>
                  <h3 className="font-headline-md text-headline-md font-semibold text-on-surface">
                    Raw Data Without Patient-Centered Context
                  </h3>
                </div>
                <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                  Standard patient portals deliver cryptic acronyms like eGFR, MCH, or Alk Phos
                  paired with stark out-of-range red highlights. These arbitrary thresholds fail to
                  articulate standard biological fluctuations, historical baselines, or situational
                  variance, immediately triggering disproportionate anxiety before a physician can
                  call.
                </p>
                <div className="p-space-sm bg-surface-container-low rounded-lg flex items-center gap-space-xs text-xs font-medium text-secondary">
                  <span className="material-symbols-outlined text-[16px] text-primary">
                    priority_high
                  </span>
                  <span>Over 74% of portal users report heightened stress upon viewing uninterpreted labs.</span>
                </div>
              </div>

              {/* Problem Card 2 */}
              <div className="p-space-lg bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/20 flex flex-col gap-space-md">
                <div className="w-12 h-12 rounded-lg bg-surface-container flex items-center justify-center text-primary-container">
                  <span className="material-symbols-outlined text-[24px]">troubleshoot</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-semibold">
                    The Internet Trap
                  </span>
                  <h3 className="font-headline-md text-headline-md font-semibold text-on-surface">
                    The Search-Engine Catastrophe Loop
                  </h3>
                </div>
                <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                  Left without contextual guidance, individuals paste isolated values into consumer
                  search engines. Commercial algorithms prioritize high-engagement, alarmist outcomes—often
                  suggesting oncological or degenerative diagnoses for slight biological shifts caused by
                  minor dehydration, intense exercise, or benign dietary variance.
                </p>
                <div className="p-space-sm bg-surface-container-low rounded-lg flex items-center gap-space-xs text-xs font-medium text-secondary">
                  <span className="material-symbols-outlined text-[16px] text-primary">
                    crisis_alert
                  </span>
                  <span>Search algorithms amplify extreme conditions over benign physiological realities.</span>
                </div>
              </div>
            </div>

            {/* Bridge Banner */}
            <div className="p-space-md bg-secondary-container/30 rounded-xl border border-secondary-container flex items-center gap-space-md">
              <span className="material-symbols-outlined text-primary text-[28px] shrink-0">
                handshake
              </span>
              <div>
                <h4 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                  From Clinical Inscrutability to Actionable Conversation
                </h4>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Our mission is not to bypass the clinician, but to prepare the patient. An educated
                  patient asks sharper questions, adheres better to care plans, and arrives at
                  appointments without paralyzing dread.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: The BloodLens Philosophy */}
        <section className="w-full px-gutter py-space-xl bg-surface-container-lowest border-y border-surface-container-high">
          <div className="max-w-7xl mx-auto flex flex-col gap-space-xl">
            <div className="flex flex-col gap-space-xs max-w-2xl">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-semibold">
                Foundational Tenets
              </span>
              <h2 className="font-headline-lg text-headline-lg font-bold text-on-surface tracking-tight">
                The BloodLens Philosophy
              </h2>
              <p className="font-body-lg text-body-lg text-on-surface-variant">
                Our architecture is governed by intellectual restraint and medical responsibility. We
                reject speculative health advice in favor of rigorous clinical clarity.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-space-xl">
              {/* Tenet 1 */}
              <div className="flex flex-col gap-space-md p-space-lg bg-surface-container-low rounded-xl border border-outline-variant/20">
                <div className="flex items-center gap-space-sm">
                  <span className="w-8 h-8 rounded-lg bg-primary-container text-on-primary flex items-center justify-center font-bold text-sm">
                    1
                  </span>
                  <h3 className="font-headline-md text-headline-md font-semibold text-on-surface">
                    Clarity Without Diagnosis
                  </h3>
                </div>
                <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                  BloodLens never diagnoses diseases, prescribes regimens, or predicts patient
                  mortality. Diagnosis is an embodied medical practice requiring physical examination,
                  comprehensive history, and clinical intuition. Our software translates laboratory
                  jargon into plain-English syntax, elucidating what each test measures and generating
                  focused, intelligent questions for the patient’s next doctor visit.
                </p>
                <div className="p-space-sm bg-surface-container-lowest rounded-lg border-l-4 border-primary text-xs leading-relaxed text-secondary">
                  <span className="font-semibold text-on-surface">Example Output Directive:</span>{" "}
                  &ldquo;Discuss with your doctor whether this mild elevation in ALT relates to recent intense exercise or your newly initiated statin medication.&rdquo;
                </div>
              </div>

              {/* Tenet 2 */}
              <div className="flex flex-col gap-space-md p-space-lg bg-surface-container-low rounded-xl border border-outline-variant/20">
                <div className="flex items-center gap-space-sm">
                  <span className="w-8 h-8 rounded-lg bg-primary-container text-on-primary flex items-center justify-center font-bold text-sm">
                    2
                  </span>
                  <h3 className="font-headline-md text-headline-md font-semibold text-on-surface">
                    Trust Through Provenance
                  </h3>
                </div>
                <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                  Every statement generated by BloodLens is grounded in peer-reviewed reference texts,
                  national health institutes, and accredited clinical laboratory guidelines. We never
                  rely on open web scraping or probabilistic guesswork. If a biomarker lacks sufficient
                  literature backing or consensus reference standards, our system explicitly flags the
                  ambiguity.
                </p>
                <div className="p-space-sm bg-surface-container-lowest rounded-lg border-l-4 border-primary text-xs leading-relaxed text-secondary">
                  <span className="font-semibold text-on-surface">Vetted Knowledge Authorities:</span>{" "}
                  National Institutes of Health (NIH), MedlinePlus, Tietz Clinical Guide to Laboratory Tests, and CDC Laboratory Standards.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: End-to-End Pipeline */}
        <section id="how-it-works" className="w-full px-gutter py-space-xl bg-surface">
          <div className="max-w-7xl mx-auto flex flex-col gap-space-xl">
            <div className="flex flex-col gap-space-xs max-w-3xl">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-semibold">
                Architectural Integrity
              </span>
              <h2 className="font-headline-lg text-headline-lg font-bold text-on-surface tracking-tight">
                How the System Works: End-to-End Pipeline
              </h2>
              <p className="font-body-lg text-body-lg text-on-surface-variant">
                We combine deterministic numeric range engines with retrieval-augmented language
                synthesis to eliminate the hallucination risks common in consumer AI.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-space-md">
              {pipelinePhases.map((phase, idx) => (
                <div
                  key={idx}
                  className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm border border-outline-variant/20 flex flex-col justify-between"
                >
                  <div className="flex flex-col gap-space-xs mb-space-md">
                    <div className="flex items-center justify-between text-secondary">
                      <span className="font-label-sm text-label-sm uppercase font-semibold text-primary">
                        {phase.phase}
                      </span>
                      <span className="material-symbols-outlined text-primary text-[22px]">
                        {phase.icon}
                      </span>
                    </div>
                    <h4 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                      {phase.title}
                    </h4>
                    <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                      {phase.desc}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-surface-container">
                    <span className="text-[11px] font-mono font-medium text-secondary">
                      {phase.badge}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 4: Why Language Models Alone Are Insufficient */}
        <section className="w-full px-gutter py-space-xl bg-surface-container-low border-y border-surface-container-high">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-center">
              {/* Technical Code Comparison Box */}
              <div className="lg:col-span-5 flex flex-col gap-space-md">
                <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-md border border-outline-variant/20 flex flex-col gap-space-md">
                  <div className="flex items-center justify-between pb-space-xs border-b border-surface-container-high">
                    <span className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                      The Hallucination Safeguard
                    </span>
                    <span className="px-2 py-0.5 rounded bg-error-container text-on-error-container font-label-sm text-label-sm font-semibold">
                      LLM Alone: Unsafe
                    </span>
                  </div>
                  <div className="flex flex-col gap-space-sm text-on-surface-variant font-body-sm text-body-sm">
                    <div className="p-space-sm bg-error-container/20 rounded-lg flex items-start gap-space-xs">
                      <span className="material-symbols-outlined text-error text-[18px] shrink-0 mt-0.5">
                        cancel
                      </span>
                      <p className="text-xs text-on-surface">
                        <strong>Unconstrained Language Models:</strong> Prone to numerical
                        hallucinations. When given &lsquo;Troponin: 0.04 ng/mL&rsquo;, stochastic generation may
                        confuse vendor-specific cutoff tiers, creating false alarms or false
                        reassurance.
                      </p>
                    </div>
                    <div className="p-space-sm bg-secondary-container/40 rounded-lg flex items-start gap-space-xs">
                      <span className="material-symbols-outlined text-primary text-[18px] shrink-0 mt-0.5">
                        check_circle
                      </span>
                      <p className="text-xs text-on-surface">
                        <strong>The BloodLens Architecture:</strong> The numerical status is locked
                        deterministically by code before the generative model ever receives the prompt.
                        The AI cannot alter whether a test is flagged low, normal, or elevated.
                      </p>
                    </div>
                  </div>
                  <div className="bg-surface-container-highest p-space-sm rounded font-mono text-[11px] text-on-surface">
                    <code>
                      {"// Strict Evaluation Kernel"}<br />
                      ASSERT(patient_val &gt;= ref_low &amp;&amp; patient_val &lt;= ref_high)<br />
                      ==&gt; STATUS = NORMAL_RANGE;<br />
                      {"// LLM receives read-only status enum"}
                    </code>
                  </div>
                </div>
              </div>

              {/* Text Explanations */}
              <div className="lg:col-span-7 flex flex-col gap-space-md">
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-semibold">
                  Engineering Safety Controls
                </span>
                <h2 className="font-headline-lg text-headline-lg font-bold text-on-surface tracking-tight">
                  Why Language Models Alone Are Insufficient for Lab Data
                </h2>
                <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed">
                  Large Language Models are probabilistic text prediction engines. While they excel at
                  converting complex scientific terminology into readable prose, they lack innate
                  mathematical reasoning.
                </p>
                <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                  A single inverted reference interval or transposed decimal point can transform a benign
                  reading into an erroneous emergency. By strictly decoupling numerical extraction and range
                  evaluation from conversational prose generation, BloodLens ensures that facts remain
                  unshakeable while explanations remain human.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md pt-space-xs">
                  <div className="flex items-start gap-space-xs">
                    <span className="material-symbols-outlined text-primary text-[20px] shrink-0">
                      verified
                    </span>
                    <span className="font-body-sm text-body-sm text-on-surface">
                      Zero probabilistic guesswork on reference threshold boundaries.
                    </span>
                  </div>
                  <div className="flex items-start gap-space-xs">
                    <span className="material-symbols-outlined text-primary text-[20px] shrink-0">
                      verified
                    </span>
                    <span className="font-body-sm text-body-sm text-on-surface">
                      Every synthetic sentence is anchored to an indexed clinical source.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 5: Our Guiding Commitments */}
        <section className="w-full px-gutter py-space-xl bg-surface">
          <div className="max-w-7xl mx-auto flex flex-col gap-space-xl">
            <div className="flex flex-col gap-space-xs max-w-3xl">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-semibold">
                Ethical Governance
              </span>
              <h2 className="font-headline-lg text-headline-lg font-bold text-on-surface tracking-tight">
                Our Guiding Commitments
              </h2>
              <p className="font-body-lg text-body-lg text-on-surface-variant">
                BloodLens operates on non-negotiable principles designed to protect your medical
                privacy and ensure unbiased, conflict-free explanations.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-space-lg">
              {/* Commitment 1 */}
              <div className="p-space-lg bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/20 flex flex-col gap-space-md">
                <div className="w-10 h-10 rounded-lg bg-secondary-container flex items-center justify-center text-primary-container">
                  <span className="material-symbols-outlined text-[22px]">privacy_tip</span>
                </div>
                <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                  Privacy by Default
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  Your health telemetry is yours alone. We do not sell diagnostic data, profile
                  health status for advertisers, or retain raw PDF files past the immediate
                  synthesis session unless you explicitly configure encrypted cloud archiving.
                </p>
                <span className="text-xs text-secondary font-medium mt-auto flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px] text-primary">
                    verified_user
                  </span>
                  Zero ad-tracking or broker sales
                </span>
              </div>

              {/* Commitment 2 */}
              <div className="p-space-lg bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/20 flex flex-col gap-space-md">
                <div className="w-10 h-10 rounded-lg bg-secondary-container flex items-center justify-center text-primary-container">
                  <span className="material-symbols-outlined text-[22px]">block</span>
                </div>
                <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                  Zero Sponsored Supplements
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  We never monetize your diagnostic review by marketing unproven wellness pills,
                  boutique hormone therapies, or sponsored supplements. Our platform exists solely
                  for medical clarity, entirely isolated from retail e-commerce incentives.
                </p>
                <span className="text-xs text-secondary font-medium mt-auto flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px] text-primary">shield</span>
                  100% Conflict-free explanations
                </span>
              </div>

              {/* Commitment 3 */}
              <div className="p-space-lg bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/20 flex flex-col gap-space-md">
                <div className="w-10 h-10 rounded-lg bg-secondary-container flex items-center justify-center text-primary-container">
                  <span className="material-symbols-outlined text-[22px]">psychology_alt</span>
                </div>
                <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                  Transparent Boundaries
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  We proactively state what we cannot do. When an atypical lab reading requires
                  clinical urgency or nuanced differential diagnosis, BloodLens directs the patient to
                  appropriate physician-led care channels rather than offering vague reassurance.
                </p>
                <span className="text-xs text-secondary font-medium mt-auto flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px] text-primary">
                    health_and_safety
                  </span>
                  Clear non-diagnostic scope
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Section 6: CTA Section */}
        <section className="w-full px-gutter py-space-xl bg-surface-container-lowest border-t border-surface-container-high">
          <div className="max-w-4xl mx-auto text-center flex flex-col items-center gap-space-md">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-semibold">
              Clarity Starts Here
            </span>
            <h2 className="font-headline-lg text-headline-lg font-bold text-on-surface tracking-tight">
              Ready to make sense of your diagnostic results?
            </h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl leading-relaxed">
              Upload your laboratory PDF or enter key biomarkers manually to generate a verified,
              source-backed patient explanation in seconds.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-space-md pt-space-xs">
              <Link
                href="/#analyzer-workbench"
                className="inline-flex items-center justify-center h-11 px-space-lg bg-primary-container text-on-primary font-label-md text-label-md font-medium rounded-lg shadow-sm hover:bg-primary transition-colors"
              >
                Analyze Your Lab Report
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center h-11 px-space-lg bg-surface-container text-on-surface hover:bg-surface-container-high font-label-md text-label-md font-medium rounded-lg transition-colors"
              >
                Contact Clinical Team
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
