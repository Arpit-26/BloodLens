import React, { useState, useRef } from "react";
import { Upload, FileText, Sparkles, AlertCircle } from "lucide-react";
import { PrivacyNotice } from "./PrivacyNotice";

interface UploadZoneProps {
  onFileSelect: (file: File) => void;
  onSelectSample: () => void;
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
    <div className="w-full max-w-xl mx-auto py-8 sm:py-14 px-4 space-y-7 animate-fade-in">
      {/* Brand Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 border border-brand-200/80 text-brand-800 text-xs font-semibold mb-1">
          <Sparkles className="w-3.5 h-3.5 text-brand-700" />
          <span>VeriLab AI Assistant</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slateText-primary tracking-tight">
          VeriLab
        </h1>
        <p className="text-base sm:text-lg text-slateText-secondary font-medium">
          Understand your lab results.
        </p>
        <p className="text-xs sm:text-sm text-slateText-muted max-w-md mx-auto leading-relaxed">
          Clear explanations, grounded in your report and trusted medical sources.
        </p>
      </div>

      {/* Primary Upload Area */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={triggerFileInput}
        className={`group relative rounded-2xl border-2 border-dashed p-8 sm:p-12 text-center cursor-pointer transition-all duration-200 ${
          isDragOver
            ? "border-brand-600 bg-brand-50/40 shadow-cardHover scale-[1.01]"
            : "border-surface-border hover:border-brand-600/60 bg-white hover:bg-surface-muted/30 shadow-card hover:shadow-cardHover"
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
                ? "bg-brand-600 text-white"
                : "bg-surface-muted group-hover:bg-brand-50 text-slateText-secondary group-hover:text-brand-700 border border-surface-border group-hover:border-brand-200"
            }`}
          >
            <Upload className="w-6 h-6 stroke-[2]" />
          </div>

          {/* Texts */}
          <div className="space-y-1">
            <h2 className="text-lg sm:text-xl font-bold text-slateText-primary tracking-tight">
              Upload your lab report
            </h2>
            <p className="text-xs sm:text-sm text-slateText-secondary">
              Drag &amp; drop your report here
            </p>
            <p className="text-xs text-slateText-muted">
              PDF supported • Your report stays private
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
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-slateText-primary text-white text-xs sm:text-sm font-semibold hover:bg-black transition-colors shadow-subtle"
            >
              Choose PDF
            </button>
          </div>
        </div>
      </div>

      {/* Error Banner if any */}
      {errorMessage && (
        <div className="p-4 rounded-xl bg-status-highBg border border-status-highBorder text-status-highText text-xs flex items-start gap-2.5 animate-fade-in">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-status-highDot" />
          <div className="flex-1">
            <span className="font-semibold">Upload failed: </span>
            {errorMessage}
          </div>
          {onClearError && (
            <button
              type="button"
              onClick={onClearError}
              className="text-status-highText hover:underline font-semibold text-[11px]"
            >
              Dismiss
            </button>
          )}
        </div>
      )}

      {/* Instant Sample Preview for Reviewers */}
      <div className="text-center space-y-2">
        <div className="text-xs text-slateText-muted">
          Don&apos;t have a lab report on hand?
        </div>
        <button
          type="button"
          onClick={onSelectSample}
          className="inline-flex items-center gap-2 text-xs font-semibold text-brand-800 hover:text-brand-900 bg-brand-50 hover:bg-brand-100/80 border border-brand-200/80 px-3.5 py-1.5 rounded-lg transition-colors shadow-subtle"
        >
          <FileText className="w-3.5 h-3.5 text-brand-700" />
          <span>Try sample report (CityCare Diagnostics Blood Panel PDF)</span>
        </button>
      </div>

      {/* Edge Case Simulation Selector for QA / Testing */}
      {onSimulateError && (
        <div className="pt-2 border-t border-surface-border/50 text-center">
          <div className="text-[11px] text-slateText-muted mb-1.5">
            Test error &amp; edge case handling:
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px]">
            <button
              type="button"
              onClick={() => onSimulateError("type")}
              className="px-2 py-0.5 rounded bg-surface-muted hover:bg-surface-subtle text-slateText-secondary border border-surface-border transition-colors"
            >
              Simulate invalid file (.docx)
            </button>
            <button
              type="button"
              onClick={() => onSimulateError("size")}
              className="px-2 py-0.5 rounded bg-surface-muted hover:bg-surface-subtle text-slateText-secondary border border-surface-border transition-colors"
            >
              Simulate oversized file (&gt;25MB)
            </button>
            <button
              type="button"
              onClick={() => onSimulateError("unreadable")}
              className="px-2 py-0.5 rounded bg-surface-muted hover:bg-surface-subtle text-slateText-secondary border border-surface-border transition-colors"
            >
              Simulate unreadable scan
            </button>
            <button
              type="button"
              onClick={() => onSimulateError("extraction")}
              className="px-2 py-0.5 rounded bg-surface-muted hover:bg-surface-subtle text-slateText-secondary border border-surface-border transition-colors"
            >
              Simulate extraction failure
            </button>
          </div>
        </div>
      )}

      {/* Small Privacy / Safety Note */}
      <PrivacyNotice variant="minimal" />
    </div>
  );
}
