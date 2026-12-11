import React from "react";
import { Sparkles, AlertCircle, HelpCircle } from "lucide-react";

interface ReportSummaryProps {
  summary: string;
  caution: string;
  unknownNotice?: string;
}

export function ReportSummary({ summary, caution, unknownNotice }: ReportSummaryProps) {
  return (
    <section className="rounded-2xl border border-surface-border bg-white p-5 sm:p-6 shadow-subtle space-y-4 text-left">
      {/* Title */}
      <div className="flex items-center gap-2 text-slateText-primary">
        <div className="w-7 h-7 rounded-lg bg-brand-50 border border-brand-200/80 flex items-center justify-center text-brand-700">
          <Sparkles className="w-4 h-4" />
        </div>
        <h2 className="text-base sm:text-lg font-bold tracking-tight">
          Your report at a glance
        </h2>
      </div>

      {/* Dynamic Hero Summary Text (Part 3) */}
      <p className="text-xs sm:text-sm text-slateText-primary leading-relaxed font-medium">
        {summary}
      </p>

      {/* Important Clinical Nuance Card (Part 6) */}
      <div className="p-3.5 rounded-xl bg-surface-muted border border-surface-border/80 flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 text-brand-700 shrink-0 mt-0.5" />
        <div className="text-xs text-slateText-secondary leading-relaxed">
          <span className="font-semibold text-slateText-primary">Important: </span>
          {caution}
        </div>
      </div>

      {/* Unknown reference interval notice if applicable (Part 6) */}
      {unknownNotice && (
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5">
          <HelpCircle className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-600 leading-relaxed">
            <span className="font-semibold text-slate-800">Notice: </span>
            {unknownNotice}
          </div>
        </div>
      )}
    </section>
  );
}
