import React from "react";
import { FileText, X, ArrowRight, ShieldCheck, RefreshCw } from "lucide-react";

interface FilePreviewProps {
  fileName: string;
  fileSize: string;
  onAnalyze: () => void;
  onReset: () => void;
  isUploading?: boolean;
}

export function FilePreview({
  fileName,
  fileSize,
  onAnalyze,
  onReset,
  isUploading = false,
}: FilePreviewProps) {
  return (
    <div className="w-full max-w-lg mx-auto py-6 animate-fade-in">
      <div className="bg-white rounded-2xl border border-surface-border p-6 sm:p-7 shadow-card space-y-6">
        {/* Top title */}
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold uppercase tracking-wider text-slateText-muted">
            Selected Laboratory Document
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Ready to analyze
          </span>
        </div>

        {/* Selected File Card */}
        <div className="flex items-center justify-between p-4 rounded-xl bg-surface-muted/60 border border-surface-border">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0 text-rose-700">
              <FileText className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="font-semibold text-sm text-slateText-primary truncate">
                {fileName}
              </div>
              <div className="flex items-center gap-2 text-xs text-slateText-muted mt-0.5">
                <span>{fileSize}</span>
                <span>•</span>
                <span>Portable Document Format (PDF)</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onReset}
            disabled={isUploading}
            aria-label="Remove selected document"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slateText-muted hover:text-slateText-primary hover:bg-surface-subtle transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Action CTAs */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onAnalyze}
            disabled={isUploading}
            className="w-full py-3 px-4 rounded-xl bg-slateText-primary text-white text-sm font-semibold hover:bg-black transition-all flex items-center justify-center gap-2 shadow-subtle group"
          >
            <span>Analyze report</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </button>

          <button
            type="button"
            onClick={onReset}
            disabled={isUploading}
            className="w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-medium text-slateText-secondary hover:text-slateText-primary hover:bg-surface-muted transition-colors flex items-center justify-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Choose another file</span>
          </button>
        </div>

        {/* Privacy Note */}
        <div className="pt-3 border-t border-surface-border/60 flex items-center justify-center gap-1.5 text-xs text-slateText-muted text-center">
          <ShieldCheck className="w-3.5 h-3.5 text-brand-700" />
          <span>Your laboratory data remains encrypted & private.</span>
        </div>
      </div>
    </div>
  );
}
