"use client";

import React, { useState } from "react";
import { LabReport, AnalysisStage, ApiError } from "@/types/report";
import { ANALYSIS_PIPELINE_STAGES, uploadReport, analyzeReport } from "@/lib/api/report";

import { UploadZone } from "./UploadZone";
import { FilePreview } from "./FilePreview";
import { AnalysisProgress } from "./AnalysisProgress";
import { ReportHeader } from "./ReportHeader";
import { ReportSummary } from "./ReportSummary";
import { ResultList } from "./ResultList";
import { AskReport } from "./AskReport";
import { SourceCitation } from "./SourceCitation";
import { CompareReportModal } from "./CompareReportModal";
import { ErrorAlert } from "./ErrorAlert";
import { PrivacyNotice } from "./PrivacyNotice";
import { Shield, BookOpen } from "lucide-react";

type AppState = "upload" | "selected" | "analyzing" | "results" | "error";

export function VeriLabApp() {
  const [appState, setAppState] = useState<AppState>("upload");
  const [selectedFile, setSelectedFile] = useState<{
    file: File | null;
    name: string;
    size: string;
    id?: string;
  } | null>(null);

  const [pipelineStages, setPipelineStages] = useState<AnalysisStage[]>(
    ANALYSIS_PIPELINE_STAGES.map((s) => ({ ...s, status: "pending" }))
  );
  const [currentStage, setCurrentStage] = useState<AnalysisStage | null>(null);
  const [report, setReport] = useState<LabReport | null>(null);
  const [apiError, setApiError] = useState<ApiError | null>(null);

  const [prefilledQuestion, setPrefilledQuestion] = useState<string>("");
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);

  // Error simulation state
  const [simulatedErrorType, setSimulatedErrorType] = useState<string | undefined>(undefined);

  // State 1 -> State 2: File picked or dropped
  const handleFileSelect = async (file: File) => {
    setApiError(null);
    try {
      // Validate with uploadReport API abstraction
      const uploadRes = await uploadReport(file, simulatedErrorType);
      setSelectedFile({
        file,
        name: file.name,
        size: uploadRes.formattedSize,
        id: uploadRes.fileId,
      });
      setAppState("selected");
    } catch (err: unknown) {
      const errorObj = err as ApiError;
      setApiError(errorObj);
      setAppState("error");
    }
  };

  // Quick 1-click Sample Report for demonstration
  const handleSelectSample = () => {
    setApiError(null);
    setSimulatedErrorType(undefined);
    const mockFile = new File(["dummy pdf content"], "CityCare_Blood_Report_Sep2026.pdf", {
      type: "application/pdf",
    });
    setSelectedFile({
      file: mockFile,
      name: "CityCare_Blood_Report_Sep2026.pdf",
      size: "1.4 MB",
      id: "file_sample_ccd_8829",
    });
    setAppState("selected");
  };

  // State 2 -> State 3 -> State 4: Run Analysis
  const handleStartAnalysis = async () => {
    if (!selectedFile) return;

    setAppState("analyzing");
    // Reset pipeline
    setPipelineStages(ANALYSIS_PIPELINE_STAGES.map((s) => ({ ...s, status: "pending" })));

    try {
      const resultReport = await analyzeReport(
        selectedFile.id || "file_temp",
        (stage) => {
          setCurrentStage(stage);
          setPipelineStages((prev) =>
            prev.map((s) => {
              if (s.id === stage.id) return stage;
              // If current index is greater, previous is completed
              const stageIndex = ANALYSIS_PIPELINE_STAGES.findIndex((x) => x.id === s.id);
              const activeIndex = ANALYSIS_PIPELINE_STAGES.findIndex((x) => x.id === stage.id);
              if (stageIndex < activeIndex) return { ...s, status: "completed" };
              return s;
            })
          );
        },
        simulatedErrorType
      );

      setReport(resultReport);
      setAppState("results");
    } catch (err: unknown) {
      const errorObj = err as ApiError;
      setApiError(errorObj);
      setAppState("error");
    }
  };

  // Reset entire application back to State 1
  const handleReset = () => {
    setAppState("upload");
    setSelectedFile(null);
    setReport(null);
    setApiError(null);
    setSimulatedErrorType(undefined);
    setPrefilledQuestion("");
  };

  // Ask about a specific test clicked in ResultDetails
  const handleAskAboutTest = (testName: string) => {
    setPrefilledQuestion(testName);
    // Smooth scroll down to ask section if needed
    const askElem = document.getElementById("ask-about-report");
    if (askElem) {
      askElem.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between selection:bg-brand-100 selection:text-brand-950">
      {/* Top Navigation Bar / Brand Header */}
      <nav className="w-full border-b border-surface-border bg-white/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="w-7 h-7 rounded-lg bg-slateText-primary text-white flex items-center justify-center font-bold text-xs tracking-wider">
              VL
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-slateText-primary group-hover:text-brand-900 transition-colors">
                VeriLab
              </div>
              <div className="text-[10px] text-slateText-muted -mt-0.5 font-medium">
                Understand your lab results
              </div>
            </div>
          </button>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface-muted text-[11px] font-medium text-slateText-secondary border border-surface-border/60">
              <Shield className="w-3 h-3 text-brand-700" />
              <span>Privacy-First Architecture</span>
            </span>

            {appState === "results" && (
              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-semibold text-slateText-secondary hover:text-slateText-primary px-2.5 py-1 rounded-md hover:bg-surface-muted transition-colors"
              >
                New report
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Main Single-Page Content */}
      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {/* STATE 1: Empty / Upload */}
        {appState === "upload" && (
          <UploadZone
            onFileSelect={handleFileSelect}
            onSelectSample={handleSelectSample}
            onSimulateError={(type) => {
              setSimulatedErrorType(type);
              if (type === "type") {
                const invalidFile = new File(["dummy"], "clinical_notes.docx", {
                  type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                });
                handleFileSelect(invalidFile);
              } else if (type === "size") {
                const bigFile = new File([new ArrayBuffer(30 * 1024 * 1024)], "scanned_volume_archive.pdf", {
                  type: "application/pdf",
                });
                handleFileSelect(bigFile);
              } else {
                handleSelectSample();
              }
            }}
            errorMessage={apiError?.message}
            onClearError={() => setApiError(null)}
          />
        )}

        {/* STATE 2: File Selected */}
        {appState === "selected" && selectedFile && (
          <FilePreview
            fileName={selectedFile.name}
            fileSize={selectedFile.size}
            onAnalyze={handleStartAnalysis}
            onReset={handleReset}
          />
        )}

        {/* STATE 3: Analyzing Pipeline */}
        {appState === "analyzing" && selectedFile && (
          <AnalysisProgress
            stages={pipelineStages}
            currentStage={currentStage}
            fileName={selectedFile.name}
          />
        )}

        {/* STATE 4: Results & Explanations */}
        {appState === "results" && report && (
          <div className="space-y-6 sm:space-y-8 animate-fade-in">
            {/* 1. Header with report identity & compact metrics */}
            <ReportHeader
              report={report}
              onReset={handleReset}
              onOpenCompare={() => setIsCompareModalOpen(true)}
            />

            {/* 2. Executive Report Summary */}
            <ReportSummary
              summary={report.summary}
              caution={report.clinicalCaution}
            />

            {/* 3. Main Workspace Grid: Test Results (left) & Grounded AI Q&A (right on large screens) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
              {/* Left Column: Results List */}
              <div className="lg:col-span-7 xl:col-span-8 space-y-6">
                <ResultList
                  results={report.results}
                  sources={report.sources}
                  onAskAboutTest={handleAskAboutTest}
                />
              </div>

              {/* Right Column: Inline Ask About Your Report */}
              <div id="ask-about-report" className="lg:col-span-5 xl:col-span-4 space-y-6">
                <AskReport
                  reportId={report.id}
                  prefilledQuestion={prefilledQuestion}
                  onClearPrefilled={() => setPrefilledQuestion("")}
                />

                {/* Grounding Reference Index */}
                <div className="rounded-2xl border border-surface-border bg-white p-5 space-y-3.5 shadow-subtle">
                  <div className="flex items-center justify-between pb-2 border-b border-surface-border">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slateText-primary uppercase tracking-wider">
                      <BookOpen className="w-3.5 h-3.5 text-brand-700" />
                      <span>Evidence Sources Grounding</span>
                    </div>
                    <span className="text-[11px] font-mono text-slateText-muted">
                      {report.sources.length} sources
                    </span>
                  </div>
                  <p className="text-xs text-slateText-secondary leading-relaxed">
                    Explanations are deterministically mapped to published clinical standards and health databases:
                  </p>
                  <div className="space-y-2">
                    {report.sources.slice(0, 4).map((source) => (
                      <SourceCitation key={source.id} citation={source} compact={true} />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Medical & Privacy Notice */}
            <div className="pt-6 border-t border-surface-border">
              <PrivacyNotice variant="card" />
            </div>
          </div>
        )}

        {/* ERROR STATE */}
        {appState === "error" && apiError && (
          <ErrorAlert
            error={apiError}
            onRetry={handleStartAnalysis}
            onReset={handleReset}
          />
        )}
      </main>

      {/* Comparison Modal */}
      <CompareReportModal
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
      />

      {/* Global Minimal Footer */}
      <footer className="w-full border-t border-surface-border py-6 mt-12 bg-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slateText-muted">
          <div>
            <span className="font-semibold text-slateText-secondary">VeriLab</span> • Understand your lab results.
          </div>
          <div>
            Built with Next.js, TypeScript, &amp; Tailwind CSS • Ready for FastAPI AI Backend
          </div>
        </div>
      </footer>
    </div>
  );
}
