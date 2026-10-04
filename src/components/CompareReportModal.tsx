import React from "react";
import { GitCompare, X, Upload, TrendingUp, Sparkles } from "lucide-react";

interface CompareReportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CompareReportModal({ isOpen, onClose }: CompareReportModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fade-in">
      <div
        className="w-full max-w-lg bg-white rounded-2xl border border-surface-border shadow-elevated p-6 space-y-5 animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-brand-50 border border-brand-200/80 flex items-center justify-center text-brand-700">
              <GitCompare className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slateText-primary">
                Compare with previous report
              </h3>
              <p className="text-xs text-slateText-muted">
                Track biomarker shifts and reference range trends over time
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-7 h-7 rounded-lg flex items-center justify-center text-slateText-muted hover:text-slateText-primary hover:bg-surface-muted transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Upload Previous Report Placeholder */}
        <div className="rounded-xl border-2 border-dashed border-surface-border p-6 text-center space-y-2 bg-surface-muted/30">
          <Upload className="w-7 h-7 mx-auto text-slateText-muted" />
          <div className="text-sm font-semibold text-slateText-primary">
            Upload a previous report to compare trends
          </div>
          <p className="text-xs text-slateText-secondary max-w-xs mx-auto">
            Drop an earlier laboratory PDF from the same or different lab to see side-by-side progression.
          </p>
          <div className="pt-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-brand-50 text-brand-800 border border-brand-200">
              <Sparkles className="w-3 h-3 text-brand-700" />
              <span>Longitudinal Comparison • Beta Feature</span>
            </span>
          </div>
        </div>

        {/* Mock Trend Preview (Educational preview of the feature) */}
        <div className="space-y-2 pt-1">
          <div className="text-[11px] font-semibold text-slateText-muted uppercase tracking-wider flex items-center gap-1.5">
            <TrendingUp className="w-3 h-3 text-brand-700" />
            <span>Preview of Longitudinal Comparison</span>
          </div>

          <div className="p-3 rounded-lg border border-surface-border bg-surface-muted/40 space-y-2 text-xs">
            <div className="flex items-center justify-between text-slateText-secondary pb-1 border-b border-surface-border/50">
              <span>Marker</span>
              <span>Previous Report (Mar 2026)</span>
              <span>Current (Sep 2026)</span>
              <span>Delta</span>
            </div>

            <div className="flex items-center justify-between font-mono text-[11px]">
              <span className="font-sans font-medium text-slateText-primary">ALT (Liver)</span>
              <span className="text-slateText-muted">68 U/L</span>
              <span className="text-slateText-primary font-bold">58 U/L</span>
              <span className="text-emerald-700 font-semibold">-10 U/L (Improving)</span>
            </div>

            <div className="flex items-center justify-between font-mono text-[11px]">
              <span className="font-sans font-medium text-slateText-primary">Vitamin D</span>
              <span className="text-slateText-muted">14 ng/mL</span>
              <span className="text-slateText-primary font-bold">18 ng/mL</span>
              <span className="text-emerald-700 font-semibold">+4 ng/mL (Rising)</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-surface-border flex items-center justify-between">
          <span className="text-xs text-slateText-muted">
            Will link directly with FastAPI time-series analyzer.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slateText-primary text-white text-xs font-semibold hover:bg-black transition-colors"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
