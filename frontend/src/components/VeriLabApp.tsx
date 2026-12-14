"use client";

import React, { useState, useCallback } from "react";
import { LabReport, AnalysisStage, ApiError } from "@/types/report";
import {
  ANALYSIS_PIPELINE_STAGES,
  uploadReport,
  analyzeReport,
  analyzeSampleReport,
} from "@/lib/api/report";

import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { HomeSections } from "./HomeSections";
import { Hero } from "./home/Hero";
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
import { BookOpen } from "lucide-react";

type AppState = "upload" | "selected" | "analyzing" | "results" | "error";

export function BloodLensApp() {
  const [appState, setAppState] = useState<AppState>("upload");
  const [selectedFile, setSelectedFile] = useState<{
    file: File | null;
    name: string;
    size: string;
    id?: string;
    isSample?: boolean;
  } | null>(null);

  const [pipelineStages, setPipelineStages] = useState<AnalysisStage[]>(
    ANALYSIS_PIPELINE_STAGES.map((s) => ({ ...s, status: "pending" })),
  );
  const [currentStage, setCurrentStage] = useState<AnalysisStage | null>(null);
  const [report, setReport] = useState<LabReport | null>(null);
  const [apiError, setApiError] = useState<ApiError | null>(null);

  const [prefilledQuestion, setPrefilledQuestion] = useState<string>("");
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);

  const [simulatedErrorType, setSimulatedErrorType] = useState<string | undefined>(undefined);

  const onProgress = useCallback((stage: AnalysisStage) => {
    setCurrentStage(stage);
    setPipelineStages((prev) =>
      prev.map((s) => {
        if (s.id === stage.id) return stage;
        const stageIndex = ANALYSIS_PIPELINE_STAGES.findIndex((x) => x.id === s.id);
        const activeIndex = ANALYSIS_PIPELINE_STAGES.findIndex((x) => x.id === stage.id);
        if (stageIndex < activeIndex) return { ...s, status: "completed" };
        return s;
      }),
    );
  }, []);

  const runFileAnalysis = useCallback(
    async (file: File, fileId?: string, simError?: string) => {
      setAppState("analyzing");
      setPipelineStages(ANALYSIS_PIPELINE_STAGES.map((s) => ({ ...s, status: "pending" })));
      setCurrentStage(null);

      try {
        const resultReport = await analyzeReport(
          fileId || "file_temp",
          onProgress,
          simError,
          file,
        );
        setReport(resultReport);
        setAppState("results");
      } catch (err: unknown) {
        const errorObj = err as ApiError;
        setApiError(errorObj);
        setAppState("error");
      } finally {
        window.dispatchEvent(new CustomEvent("bloodlens:energy", { detail: 0 }));
      }
    },
    [onProgress],
  );

  // From Hero: immediately validate and analyze chosen/dropped PDF
  const handleFileSelect = async (file: File, overrideSimError?: string) => {
    const simErr = overrideSimError ?? simulatedErrorType;
    setApiError(null);
    try {
      const uploadRes = await uploadReport(file, simErr);
      setSelectedFile({
        file,
        name: file.name,
        size: uploadRes.formattedSize,
        id: uploadRes.fileId,
        isSample: false,
      });
      await runFileAnalysis(file, uploadRes.fileId, simErr);
    } catch (err: unknown) {
      window.dispatchEvent(new CustomEvent("bloodlens:energy", { detail: 0 }));
      const errorObj = err as ApiError;
      setApiError(errorObj);
      setAppState("error");
    }
  };

  // From Hero: 1-click sample report analysis via backend /api/extract/sample
  const handleSelectSample = async () => {
    setApiError(null);
    setSimulatedErrorType(undefined);
    const sampleName = "Sterling_Accuris_Pathology_Report.pdf";
    setSelectedFile({
      file: null,
      name: sampleName,
      size: "6.6 MB",
      id: `file_sample_${Date.now()}`,
      isSample: true,
    });
    setAppState("analyzing");
    setPipelineStages(ANALYSIS_PIPELINE_STAGES.map((s) => ({ ...s, status: "pending" })));
    setCurrentStage(null);

    try {
      const resultReport = await analyzeSampleReport(onProgress);
      setReport(resultReport);
      setAppState("results");
    } catch (err: unknown) {
      const errorObj = err as ApiError;
      setApiError(errorObj);
      setAppState("error");
    } finally {
      window.dispatchEvent(new CustomEvent("bloodlens:energy", { detail: 0 }));
    }
  };

  // Used if FilePreview or ErrorAlert retries
  const handleStartAnalysis = async () => {
    if (!selectedFile) return;
    if (selectedFile.isSample) {
      await handleSelectSample();
    } else if (selectedFile.file) {
      await runFileAnalysis(selectedFile.file, selectedFile.id, simulatedErrorType);
    }
  };

  const handleReset = () => {
    setAppState("upload");
    setSelectedFile(null);
    setReport(null);
    setApiError(null);
    setSimulatedErrorType(undefined);
    setPrefilledQuestion("");
    window.dispatchEvent(new CustomEvent("bloodlens:energy", { detail: 0 }));
  };

  const handleAskAboutTest = (testName: string) => {
    setPrefilledQuestion(testName);
    const askElem = document.getElementById("ask-about-report");
    if (askElem) {
      askElem.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-background text-on-surface">
      {/* Shared Navigation Header */}
      <Navbar />

      {/* Main Single-Page Content & Tool Workbench */}
      <main className="flex-1 w-full">
        {/* Active Session Status Bar (if in results state) */}
        {appState === "results" && (
          <div className="bg-surface-container-low border-b border-surface-container-high py-2.5 px-gutter">
            <div className="max-w-7xl mx-auto flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-status-normalDot animate-pulse" />
                <span className="font-semibold text-on-surface">
                  Analysis Active: {selectedFile?.name || report?.fileName || "Blood Report"}
                </span>
                <span className="hidden sm:inline text-secondary">
                  • Evaluated against printed clinical reference ranges
                </span>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="font-semibold text-primary hover:text-primary-container inline-flex items-center gap-1 transition-colors"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[16px]">
                  add_circle
                </span>
                <span>Analyze New Report</span>
              </button>
            </div>
          </div>
        )}

        {/* STATE 1: Full-Bleed 3D Hero Section */}
        {appState === "upload" && (
          <div id="analyzer-workbench" className="w-full">
            <Hero
              onFile={(file) => handleFileSelect(file)}
              onSample={handleSelectSample}
              onSimulateError={(type) => {
                setSimulatedErrorType(type);
                if (type === "type") {
                  const invalidFile = new File(["dummy"], "clinical_notes.docx", {
                    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                  });
                  handleFileSelect(invalidFile, type);
                } else if (type === "size") {
                  const bigFile = new File(
                    [new ArrayBuffer(30 * 1024 * 1024)],
                    "scanned_volume_archive.pdf",
                    { type: "application/pdf" },
                  );
                  handleFileSelect(bigFile, type);
                } else {
                  const dummyPdf = new File(["%PDF-1.4 dummy"], "sample_scan.pdf", {
                    type: "application/pdf",
                  });
                  handleFileSelect(dummyPdf, type);
                }
              }}
            />
          </div>
        )}

        {/* Workbench container for Selected / Analyzing / Results / Error states */}
        {appState !== "upload" && (
          <div className="relative w-full overflow-hidden">
            <section id="analyzer-workbench" className="relative z-10 w-full max-w-7xl mx-auto px-gutter py-6 sm:py-10">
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
                  <ReportHeader
                    report={report}
                    onReset={handleReset}
                    onOpenCompare={() => setIsCompareModalOpen(true)}
                  />

                  <ReportSummary
                    summary={report.summary}
                    caution={report.clinicalCaution}
                    unknownNotice={report.unknownNotice}
                  />

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
                    <div className="lg:col-span-7 xl:col-span-8 space-y-6">
                      <ResultList
                        results={report.results}
                        sources={report.sources}
                        onAskAboutTest={handleAskAboutTest}
                      />
                    </div>

                    <div id="ask-about-report" className="lg:col-span-5 xl:col-span-4 space-y-6">
                      <AskReport
                        reportId={report.id}
                        prefilledQuestion={prefilledQuestion}
                        onClearPrefilled={() => setPrefilledQuestion("")}
                      />

                      <div className="rounded-2xl border border-surface-container-high bg-surface-container-lowest p-5 space-y-3.5 shadow-sm text-left">
                        <div className="flex items-center justify-between pb-2 border-b border-surface-container-high">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-on-surface uppercase tracking-wider">
                            <BookOpen className="w-3.5 h-3.5 text-primary" />
                            <span>Trusted Medical Sources</span>
                          </div>
                          <span className="text-[11px] font-mono text-secondary">
                            {report.sources.length} sources
                          </span>
                        </div>
                        <p className="text-xs text-on-surface-variant leading-relaxed">
                          Explanations are generated from report data and retrieved evidence from trusted medical sources.
                        </p>
                        <div className="space-y-2">
                          {report.sources.slice(0, 4).map((source) => (
                            <SourceCitation key={source.id} citation={source} compact={true} />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-surface-container-high">
                    <PrivacyNotice variant="card" />
                  </div>
                </div>
              )}

              {/* ERROR STATE */}
              {appState === "error" && apiError && (
                <ErrorAlert
                  error={apiError}
                  onRetry={
                    apiError.code === "ANALYSIS_FAILED" || apiError.code === "UNKNOWN_ERROR"
                      ? handleStartAnalysis
                      : undefined
                  }
                  onReset={handleReset}
                />
              )}
            </section>
          </div>
        )}

        {/* Structured SEO Content & Design Sections */}
        <HomeSections />
      </main>

      {/* Comparison Modal */}
      <CompareReportModal
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
      />

      {/* Global Comprehensive Footer */}
      <Footer />
    </div>
  );
}

export { BloodLensApp as VeriLabApp };
