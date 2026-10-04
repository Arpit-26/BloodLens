import React from "react";
import { Sparkles, AlertCircle } from "lucide-react";

interface ReportSummaryProps {
  summary: string;
  caution: string;
}

export function ReportSummary({ summary, caution }: ReportSummaryProps) {
  return (
    <section className="rounded-2xl border border-surface-border bg-white p-5 sm:p-6 shadow-subtle space-y-4">
      {/* Title */}
      <div className="flex items-center gap-2 text-slateText-primary">
        <div className="w-7 h-7 rounded-lg bg-brand-50 border border-brand-200/80 flex items-center justify-center text-brand-700">
          <Sparkles className="w-4 h-4" />
        </div>
        <h2 className="text-base sm:text-lg font-bold tracking-tight">
          Your report at a glance
        </h2>
      </div>

      {/* Main summary text */}
      <p className="text-xs sm:text-sm text-slateText-secondary leading-relaxed">
        {summary}
      </p>

      {/* Clinical nuance notice */}
      <div className="p-3.5 rounded-xl bg-surface-muted border border-surface-border/80 flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 text-slateText-secondary shrink-0 mt-0.5" />
        <div className="text-xs text-slateText-secondary leading-relaxed">
          <span className="font-semibold text-slateText-primary">Important: </span>
          {caution}
        </div>
      </div>
    </section>
  );
}
