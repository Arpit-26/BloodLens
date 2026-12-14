import React from "react";
import { AlertCircle, RotateCcw, FileWarning, Upload } from "lucide-react";
import { ApiError } from "@/types/report";

interface ErrorAlertProps {
  error: ApiError;
  onRetry?: () => void;
  onReset: () => void;
}

export function ErrorAlert({ error, onRetry, onReset }: ErrorAlertProps) {
  const isInvalidReport =
    error.code === "NOT_A_LAB_REPORT" ||
    error.code === "INVALID_FILE_TYPE" ||
    error.code === "UNREADABLE_DOCUMENT" ||
    error.code === "FILE_TOO_LARGE";

  const heading =
    error.code === "NOT_A_LAB_REPORT"
      ? "Not a valid blood report PDF"
      : error.code === "INVALID_FILE_TYPE" || error.code === "UNREADABLE_DOCUMENT"
        ? "Invalid or unreadable PDF"
        : error.code === "FILE_TOO_LARGE"
          ? "PDF file is too large"
          : "Unable to process report";

  return (
    <div className="w-full max-w-lg mx-auto py-8 px-4 animate-fade-in">
      <div className="bg-white rounded-2xl border border-rose-200 p-6 sm:p-7 shadow-card space-y-5">
        <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-700 mx-auto">
          <FileWarning className="w-6 h-6" />
        </div>

        <div className="text-center space-y-1.5">
          <h2 className="text-lg font-bold text-slateText-primary">{heading}</h2>
          <p className="text-xs sm:text-sm text-slateText-secondary">{error.message}</p>
        </div>

        {error.remediation && (
          <div className="p-3.5 rounded-xl bg-surface-muted border border-surface-border text-xs text-slateText-secondary leading-relaxed flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-slateText-muted shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slateText-primary">What to check: </span>
              {error.remediation}
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center gap-2 pt-2">
          <button
            type="button"
            onClick={onReset}
            className="w-full py-2.5 px-4 rounded-xl bg-bl-ink text-white text-xs sm:text-sm font-semibold hover:bg-bl-deep transition-colors flex items-center justify-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload again</span>
          </button>

          {onRetry && !isInvalidReport && (
            <button
              type="button"
              onClick={onRetry}
              className="w-full py-2.5 px-4 rounded-xl border border-surface-border text-slateText-secondary hover:text-slateText-primary hover:bg-surface-muted text-xs sm:text-sm font-medium transition-colors flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retry analysis</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
