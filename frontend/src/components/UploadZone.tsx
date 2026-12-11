import React, { useState, useRef } from "react";
import { Upload, FileText, AlertCircle } from "lucide-react";
import { PrivacyNotice } from "./PrivacyNotice";

interface UploadZoneProps {
  onFileSelect: (file: File) => void;
  onSelectSample: (samplePath?: string, sampleName?: string) => void;
  onSimulateError?: (errorType: string) => void;
  errorMessage?: string | null;
  onClearError?: () => void;
}

export function UploadZone({
  onFileSelect,
  onSelectSample,
  onSimulateError,
  errorMessage,
  onClearError,
}: UploadZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [showDevTools, setShowDevTools] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];
      onFileSelect(droppedFile);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files[0]);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="w-full max-w-2xl mx-auto py-6 sm:py-10 px-4 space-y-7 animate-fade-in">
      {/* Brand Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/75 backdrop-blur-md border border-white/90 shadow-sm text-on-secondary-fixed text-xs font-semibold">
          <span className="material-symbols-outlined text-[16px] text-primary">verified_user</span>
          <span className="uppercase tracking-wider">Evidence-Grounded Health Intelligence</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-on-surface tracking-tight font-headline">
          Understand your lab results.
        </h1>
        <p className="text-sm sm:text-base text-on-surface-variant max-w-lg mx-auto leading-relaxed">
          BloodLens is a free blood report analyzing tool. Upload your blood test report and get
          clear, easy-to-understand explanations grounded in the actual results and reference ranges
          printed by your diagnostic laboratory.
        </p>
      </div>

      {/* Primary Upload Area */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={triggerFileInput}
        className={`group relative rounded-2xl border-2 border-dashed p-8 sm:p-12 text-center cursor-pointer transition-all duration-200 backdrop-blur-xl ${
          isDragOver
            ? "border-primary bg-secondary-container/45 shadow-cardHover scale-[1.01]"
            : "border-outline-variant/80 hover:border-primary-container bg-white/80 hover:bg-white/90 shadow-[0_14px_38px_rgba(13,92,88,0.08),inset_0_1px_0_rgba(255,255,255,0.95)] hover:shadow-cardHover"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          onChange={handleFileChange}
          className="hidden"
          aria-label="Upload laboratory report PDF"
        />

        <div className="space-y-4 max-w-sm mx-auto">
          {/* Upload Icon */}
          <div
            className={`w-14 h-14 mx-auto rounded-2xl flex items-center justify-center transition-colors duration-200 ${
              isDragOver
                ? "bg-primary-container text-on-primary"
                : "bg-surface-container-low group-hover:bg-secondary-container text-primary border border-outline-variant/30"
            }`}
          >
            <Upload className="w-6 h-6 stroke-[2]" />
          </div>

          {/* Texts */}
          <div className="space-y-1">
            <h2 className="text-lg sm:text-xl font-bold text-on-surface tracking-tight font-headline">
              Upload your lab report
            </h2>
            <p className="text-xs sm:text-sm text-on-surface-variant">
              Drop your PDF here or choose a file directly from your computer or phone.
            </p>
            <p className="text-xs text-secondary">
              PDF supported • Max 25MB • Text-based clinical lab reports
            </p>
          </div>

          {/* Button CTA */}
          <div className="pt-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                triggerFileInput();
              }}
              className="inline-flex items-center justify-center gap-1.5 px-6 py-2.5 rounded-lg bg-primary-container hover:bg-primary text-on-primary text-xs sm:text-sm font-semibold transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
            >
              <span className="material-symbols-outlined text-[18px]">folder_open</span>
              <span>Choose PDF Document</span>
            </button>
          </div>
        </div>
      </div>

      {/* Error Banner if any */}
      {errorMessage && (
        <div className="p-4 rounded-xl bg-error-container border border-error/30 text-on-error-container text-xs flex items-start gap-2.5 animate-fade-in">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-error" />
          <div className="flex-1">
            <span className="font-semibold">Upload failed: </span>
            {errorMessage}
          </div>
          {onClearError && (
            <button
              type="button"
              onClick={onClearError}
              className="text-on-error-container hover:underline font-semibold text-[11px]"
            >
              Dismiss
            </button>
          )}
        </div>
      )}

      {/* Instant Sample Preview for Reviewers */}
      <div className="text-center">
        <button
          type="button"
          onClick={() => onSelectSample("/sterling_accuris_report.pdf", "Sterling_Accuris_Pathology_Report.pdf")}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-on-primary bg-white/80 backdrop-blur-md hover:bg-primary-container border border-secondary/30 px-3.5 py-2 rounded-lg transition-colors shadow-sm"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Try Sample Report (Sterling Accuris • 19 pages)</span>
        </button>
      </div>

      {/* Edge Case Simulation Selector for QA / Testing */}
      {onSimulateError && (
        <div className="pt-2 border-t border-surface-container-high text-center">
          <button
            type="button"
            onClick={() => setShowDevTools(!showDevTools)}
            aria-expanded={showDevTools}
            aria-controls="dev-simulation-tools"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-secondary hover:text-on-surface py-1 px-2.5 rounded-lg hover:bg-surface-container transition-colors focus:outline-none focus:ring-2 focus:ring-primary-container"
          >
            <span className="material-symbols-outlined text-[16px]">tune</span>
            <span>{showDevTools ? "Hide Developer Tools" : "Developer Tools (Edge Case Simulation)"}</span>
            <span
              className={`material-symbols-outlined text-[16px] transition-transform duration-200 ${
                showDevTools ? "rotate-180" : ""
              }`}
            >
              expand_more
            </span>
          </button>

          {showDevTools && (
            <div id="dev-simulation-tools" className="mt-2.5 space-y-1.5 animate-fade-in">
              <div className="text-[11px] text-secondary font-medium">
                Test error &amp; edge case handling:
              </div>
              <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => onSimulateError("type")}
                  className="px-2 py-0.5 rounded bg-surface-container hover:bg-surface-container-high text-on-surface-variant border border-outline-variant/30 transition-colors"
                >
                  Simulate invalid file (.docx)
                </button>
                <button
                  type="button"
                  onClick={() => onSimulateError("size")}
                  className="px-2 py-0.5 rounded bg-surface-container hover:bg-surface-container-high text-on-surface-variant border border-outline-variant/30 transition-colors"
                >
                  Simulate oversized file (&gt;25MB)
                </button>
                <button
                  type="button"
                  onClick={() => onSimulateError("unreadable")}
                  className="px-2 py-0.5 rounded bg-surface-container hover:bg-surface-container-high text-on-surface-variant border border-outline-variant/30 transition-colors"
                >
                  Simulate unreadable scan
                </button>
                <button
                  type="button"
                  onClick={() => onSimulateError("extraction")}
                  className="px-2 py-0.5 rounded bg-surface-container hover:bg-surface-container-high text-on-surface-variant border border-outline-variant/30 transition-colors"
                >
                  Simulate extraction failure
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Small Privacy / Safety Note */}
      <PrivacyNotice variant="minimal" />
    </div>
  );
}
