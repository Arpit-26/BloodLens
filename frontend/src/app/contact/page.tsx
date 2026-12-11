"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function ContactPage() {
  const [fullName, setFullName] = useState("");
  const [emailAddress, setEmailAddress] = useState("");
  const [category, setCategory] = useState("feedback");
  const [reportId, setReportId] = useState("");
  const [messageBody, setMessageBody] = useState("");
  const [privacyAck, setPrivacyAck] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !emailAddress || !messageBody || !privacyAck) return;

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      setFullName("");
      setEmailAddress("");
      setReportId("");
      setMessageBody("");
      setPrivacyAck(false);
    }, 600);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-surface">
      <Navbar />

      <main className="flex-1 w-full bg-background min-h-screen">
        <div className="relative w-full max-w-7xl mx-auto px-gutter py-space-xl">
          {/* Ambient Subtle Depth Accents */}
          <div className="absolute top-12 left-1/4 w-96 h-96 bg-primary-fixed/20 rounded-full blur-3xl pointer-events-none -z-10" />
          <div className="absolute bottom-10 right-10 w-80 h-80 bg-secondary-container/30 rounded-full blur-2xl pointer-events-none -z-10" />

          {/* Editorial Header Section */}
          <div className="max-w-3xl mb-space-xl">
            <div className="inline-flex items-center gap-space-xs px-space-sm py-1 rounded bg-secondary-container/60 mb-space-sm text-on-secondary-fixed">
              <span className="material-symbols-outlined text-[16px] text-primary">
                clinical_notes
              </span>
              <span className="font-label-sm text-label-sm uppercase tracking-wider font-semibold">
                Clinical Support &amp; Inquiries
              </span>
            </div>
            <h1 className="font-headline-xl text-headline-xl sm:text-[44px] sm:leading-[52px] text-on-surface tracking-tight font-bold mb-space-sm">
              Contact BloodLens
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed">
              Have feedback, found an issue with report parsing, or want to suggest an improvement?
              We would love to hear from you.
            </p>
          </div>

          {/* Main Content Split Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-start">
            {/* Left Column: Primary Contact Form */}
            <div className="lg:col-span-7 bg-surface-container-lowest rounded-xl p-space-lg shadow-sm border border-outline-variant/20 flex flex-col gap-space-lg">
              <form onSubmit={handleSubmit} className="flex flex-col gap-space-md">
                {/* Full Name */}
                <div className="flex flex-col gap-space-xs">
                  <label
                    htmlFor="fullName"
                    className="font-label-md text-label-md text-on-surface font-medium flex items-center justify-between"
                  >
                    <span>Full Name</span>
                    <span className="font-label-sm text-label-sm text-secondary">Required</span>
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[18px] text-outline">
                      person
                    </span>
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Dr. Evelyn Vance or Jane Doe"
                      className="w-full pl-10 pr-space-md py-2.5 bg-surface-container-low text-on-surface placeholder:text-outline/70 rounded-lg font-body-md text-body-md transition-all focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary-container"
                    />
                  </div>
                </div>

                {/* Email Address */}
                <div className="flex flex-col gap-space-xs">
                  <label
                    htmlFor="emailAddress"
                    className="font-label-md text-label-md text-on-surface font-medium flex items-center justify-between"
                  >
                    <span>Work or Personal Email</span>
                    <span className="font-label-sm text-label-sm text-secondary">
                      Strictly confidential
                    </span>
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[18px] text-outline">
                      alternate_email
                    </span>
                    <input
                      id="emailAddress"
                      name="emailAddress"
                      type="email"
                      required
                      value={emailAddress}
                      onChange={(e) => setEmailAddress(e.target.value)}
                      placeholder="clinician@institution.org"
                      className="w-full pl-10 pr-space-md py-2.5 bg-surface-container-low text-on-surface placeholder:text-outline/70 rounded-lg font-body-md text-body-md transition-all focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary-container"
                    />
                  </div>
                </div>

                {/* Subject Category */}
                <div className="flex flex-col gap-space-xs">
                  <label
                    htmlFor="category"
                    className="font-label-md text-label-md text-on-surface font-medium"
                  >
                    Topic or Category
                  </label>
                  <div className="relative">
                    <select
                      id="category"
                      name="category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-space-md py-2.5 bg-surface-container-low text-on-surface rounded-lg font-body-md text-body-md transition-all appearance-none focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary-container cursor-pointer"
                    >
                      <option value="parsing">Report parsing question</option>
                      <option value="feedback">General feedback</option>
                      <option value="correction">Citation / Content correction</option>
                      <option value="press">Press &amp; Institutional Inquiries</option>
                    </select>
                    <span className="material-symbols-outlined absolute right-3.5 top-1/2 -translate-y-1/2 text-[20px] text-outline pointer-events-none">
                      expand_more
                    </span>
                  </div>
                </div>

                {/* Report Reference Tag */}
                <div className="flex flex-col gap-space-xs">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="reportId"
                      className="font-label-md text-label-md text-on-surface font-medium"
                    >
                      Telemetry / Session Hash{" "}
                      <span className="font-body-sm text-body-sm text-secondary">(Optional)</span>
                    </label>
                    <span className="font-label-sm text-label-sm text-secondary">E.g. #BL-8941</span>
                  </div>
                  <input
                    id="reportId"
                    name="reportId"
                    type="text"
                    value={reportId}
                    onChange={(e) => setReportId(e.target.value)}
                    placeholder="BL-XXXX-XXXX"
                    className="w-full px-space-md py-2 bg-surface-container-low text-on-surface placeholder:text-outline/70 rounded-lg font-mono text-sm transition-all focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary-container"
                  />
                </div>

                {/* Message Body */}
                <div className="flex flex-col gap-space-xs">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="messageBody"
                      className="font-label-md text-label-md text-on-surface font-medium"
                    >
                      Detailed Message
                    </label>
                    <span className="font-mono text-xs text-secondary">
                      {messageBody.length} / 1200
                    </span>
                  </div>
                  <textarea
                    id="messageBody"
                    name="messageBody"
                    required
                    maxLength={1200}
                    rows={5}
                    value={messageBody}
                    onChange={(e) => setMessageBody(e.target.value)}
                    placeholder="Please describe the discrepancy, feedback, or inquiry in detail..."
                    className="w-full p-space-md bg-surface-container-low text-on-surface placeholder:text-outline/70 rounded-lg font-body-md text-body-md transition-all focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary-container resize-y"
                  />
                </div>

                {/* Privacy Consent Check */}
                <div className="flex items-start gap-space-sm pt-space-xs">
                  <input
                    id="privacyAck"
                    type="checkbox"
                    required
                    checked={privacyAck}
                    onChange={(e) => setPrivacyAck(e.target.checked)}
                    className="mt-1 w-4 h-4 rounded text-primary-container focus:ring-primary-container cursor-pointer"
                  />
                  <label
                    htmlFor="privacyAck"
                    className="font-body-sm text-body-sm text-on-surface-variant cursor-pointer select-none leading-relaxed"
                  >
                    I understand that BloodLens operates as an educational laboratory synthesis tool and
                    communications through this form do not establish a patient-physician relationship.
                  </label>
                </div>

                {/* Submission Button & Transmit Status */}
                <div className="pt-space-sm flex flex-col sm:flex-row items-center justify-between gap-space-md">
                  <button
                    id="submitBtn"
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-space-sm px-space-lg h-11 bg-primary-container hover:bg-primary text-on-primary font-label-md text-label-md font-medium rounded-lg shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-primary-container disabled:opacity-75"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="material-symbols-outlined text-[18px] animate-spin">
                          progress_activity
                        </span>
                        <span>Transmitting...</span>
                      </>
                    ) : (
                      <>
                        <span>Send message</span>
                        <span className="material-symbols-outlined text-[18px]">send</span>
                      </>
                    )}
                  </button>
                  <div className="flex items-center gap-space-xs text-secondary font-label-sm text-label-sm">
                    <span className="material-symbols-outlined text-[16px] text-surface-tint">
                      info
                    </span>
                    <span>UI preview form • Use GitHub Issues for live bug reports</span>
                  </div>
                </div>

                {/* Inline Confirmation Feedback */}
                {isSubmitted && (
                  <div className="p-space-md rounded-lg bg-secondary-container text-on-secondary-fixed flex items-start gap-space-sm mt-space-sm border border-secondary/30 animate-fade-in">
                    <span className="material-symbols-outlined text-primary text-[22px] shrink-0 mt-0.5">
                      check_circle
                    </span>
                    <div className="flex flex-col gap-0.5">
                      <p className="font-headline-sm text-headline-sm font-semibold text-primary">
                        Feedback Noted (Preview)
                      </p>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        This contact form is currently a frontend UI preview and does not dispatch
                        emails. For parsing bugs or feature suggestions, please open an issue on{" "}
                        <a
                          href="https://github.com/Arpit-26/BloodLens/issues"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary font-semibold underline"
                        >
                          GitHub (Arpit-26/BloodLens)
                        </a>
                        .
                      </p>
                    </div>
                  </div>
                )}
              </form>
            </div>

            {/* Right Column: Advisory, Privacy & Response Specs */}
            <div className="lg:col-span-5 flex flex-col gap-space-lg">
              {/* Critical Medical Safety Advisory Notice */}
              <div className="bg-surface-container rounded-xl p-space-lg shadow-sm border border-surface-container-high flex flex-col gap-space-sm relative overflow-hidden">
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-secondary" />
                <div className="flex items-center gap-space-xs text-on-surface">
                  <span className="material-symbols-outlined text-secondary text-[22px]">
                    health_and_safety
                  </span>
                  <span className="font-headline-sm text-headline-sm font-semibold tracking-tight">
                    Clinical Safety Advisory
                  </span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  For acute medical concerns, urgent symptoms, or personalized clinical decisions,
                  please contact your primary care physician or local emergency medical services
                  immediately.
                </p>
                <div className="p-space-sm rounded-lg bg-surface-container-high/60 mt-space-xs">
                  <p className="font-label-sm text-label-sm text-secondary leading-normal">
                    BloodLens cannot review time-sensitive clinical emergencies, prescribe
                    pharmaceuticals, or render diagnostic care through support inquiries.
                  </p>
                </div>
              </div>

              {/* Session Scope Reassurance */}
              <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm border border-outline-variant/20 flex flex-col gap-space-md">
                <div className="flex items-center gap-space-xs">
                  <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined text-[18px]">lock</span>
                  </div>
                  <h2 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                    How BloodLens Handles Reports
                  </h2>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  BloodLens is designed around simple, account-free educational report reviews:
                </p>
                <ul className="flex flex-col gap-space-sm font-body-sm text-body-sm text-on-surface">
                  <li className="flex items-start gap-space-xs">
                    <span className="material-symbols-outlined text-surface-tint text-[18px] shrink-0 mt-0.5">
                      check_small
                    </span>
                    <span>
                      <strong>No Account Required:</strong> Analyze your PDF and inspect ranges
                      without signing up or creating a user profile.
                    </span>
                  </li>
                  <li className="flex items-start gap-space-xs">
                    <span className="material-symbols-outlined text-surface-tint text-[18px] shrink-0 mt-0.5">
                      check_small
                    </span>
                    <span>
                      <strong>In-Memory Backend Sessions:</strong> Extracted results are held in
                      active server memory for follow-up Q&amp;A during your session.
                    </span>
                  </li>
                  <li className="flex items-start gap-space-xs">
                    <span className="material-symbols-outlined text-surface-tint text-[18px] shrink-0 mt-0.5">
                      check_small
                    </span>
                    <span>
                      <strong>Please Omit Sensitive Identifiers:</strong> Do not paste personal
                      health numbers or private medical records into this feedback form.
                    </span>
                  </li>
                </ul>
              </div>

              {/* Project Links & Status Card */}
              <div className="bg-surface-container-low rounded-xl p-space-lg border border-surface-container-high flex flex-col gap-space-md">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider font-semibold text-secondary">
                    Project &amp; Issue Tracker
                  </span>
                  <span className="inline-flex items-center gap-1 font-label-sm text-label-sm text-surface-tint font-medium">
                    <span className="w-2 h-2 rounded-full bg-primary-container animate-pulse" />
                    Open Source
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-space-sm">
                  <div className="bg-surface-container-lowest p-space-sm rounded-lg flex flex-col border border-surface-container-high">
                    <span className="font-label-sm text-label-sm text-secondary">
                      Bug Reports
                    </span>
                    <a
                      href="https://github.com/Arpit-26/BloodLens/issues"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-data-metric text-sm font-semibold text-primary hover:underline mt-1"
                    >
                      GitHub Issues →
                    </a>
                    <span className="font-data-range text-data-range text-secondary mt-0.5">
                      Parsing &amp; UI fixes
                    </span>
                  </div>
                  <div className="bg-surface-container-lowest p-space-sm rounded-lg flex flex-col border border-surface-container-high">
                    <span className="font-label-sm text-label-sm text-secondary">API Engine</span>
                    <span className="font-data-metric text-sm font-semibold text-on-surface mt-1">
                      FastAPI v1.0.0
                    </span>
                    <span className="font-data-range text-data-range text-secondary mt-0.5">
                      Next.js 14 frontend
                    </span>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between text-secondary font-label-sm text-label-sm pt-space-xs gap-1 border-t border-surface-container-high">
                  <span>Repository: github.com/Arpit-26/BloodLens</span>
                  <span>Educational Tool</span>
                </div>
              </div>
            </div>
          </div>

          {/* Editorial Clinical Assurance Banner */}
          <div className="mt-space-xl p-space-lg rounded-xl bg-surface-container-lowest shadow-sm border border-outline-variant/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-space-md">
            <div className="flex items-center gap-space-md">
              <div className="w-12 h-12 rounded-lg bg-surface-container flex items-center justify-center text-primary shrink-0">
                <span className="material-symbols-outlined text-[24px]">science</span>
              </div>
              <div className="flex flex-col">
                <span className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                  Deterministic Clinical Methodology
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  Noticing a parsing discrepancy or range edge case? Review how our deterministic
                  classifier evaluates printed intervals.
                </span>
              </div>
            </div>
            <Link
              href="/about#how-it-works"
              className="shrink-0 inline-flex items-center gap-space-xs text-primary font-label-md text-label-md font-semibold hover:underline"
            >
              <span>Review methodology</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
