import React from "react";
import { AnalysisStage } from "@/types/report";
import { Check, Loader2, FileText, Sparkles } from "lucide-react";

interface AnalysisProgressProps {
  stages: AnalysisStage[];
  currentStage: AnalysisStage | null;
  fileName: string;
}

export function AnalysisProgress({
  stages,
  currentStage,
  fileName,
}: AnalysisProgressProps) {
  // Determine dynamic heading based on active stage
  const headingText = (() => {
    switch (currentStage?.id) {
      case "reading":
        return "Reading your report...";
      case "extracting":
        return "Extracting laboratory values...";
      case "verifying":
        return "Verifying reference intervals...";
      case "explaining":
        return "Grounding evidence & explanations...";
      case "summarizing":
        return "Synthesizing report summary...";
      default:
        return "Analyzing report...";
    }
  })();

  const activeIndex = stages.findIndex((s) => s.status === "active");
  const completedCount = stages.filter((s) => s.status === "completed").length;
  const progressPercentage = Math.round(
    ((completedCount + (activeIndex >= 0 ? 0.5 : 0)) / stages.length) * 100
  );

  return (
    <div className="w-full max-w-lg mx-auto py-8 px-4 animate-fade-in">
      <div className="bg-white rounded-2xl border border-surface-border p-6 sm:p-8 shadow-card space-y-6">
        {/* Top Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-brand-50 border border-brand-200/80 flex items-center justify-center text-brand-700">
            <Sparkles className="w-6 h-6 animate-pulse-subtle" />
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slateText-primary tracking-tight">
            {headingText}
          </h2>
          <p className="text-xs sm:text-sm text-slateText-secondary max-w-sm mx-auto leading-relaxed">
            {currentStage?.detail || "Processing laboratory tests and reference ranges."}
          </p>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface-muted text-[11px] font-mono text-slateText-muted mt-1">
            <FileText className="w-3 h-3" />
            <span>{fileName}</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-[11px] font-semibold text-slateText-muted">
            <span>Pipeline progress</span>
            <span>{progressPercentage}%</span>
          </div>
          <div className="h-1.5 w-full bg-surface-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-brand-600 transition-all duration-500 ease-out rounded-full"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>

        {/* Multi-stage Stepper Pipeline */}
        <div className="space-y-3 pt-2">
          {stages.map((stage) => {
            const isCompleted = stage.status === "completed";
            const isActive = stage.status === "active";
            const isPending = stage.status === "pending";

            return (
              <div
                key={stage.id}
                className={`flex items-start gap-3 p-2.5 rounded-xl transition-colors duration-200 ${
                  isActive
                    ? "bg-brand-50/50 border border-brand-200/60"
                    : "border border-transparent"
                }`}
              >
                {/* Status Indicator Icon */}
                <div className="shrink-0 mt-0.5">
                  {isCompleted && (
                    <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  )}
                  {isActive && (
                    <div className="w-5 h-5 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center">
                      <Loader2 className="w-3 h-3 animate-spin text-brand-700" />
                    </div>
                  )}
                  {isPending && (
                    <div className="w-5 h-5 rounded-full border border-surface-border bg-surface-muted flex items-center justify-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-surface-border" />
                    </div>
                  )}
                </div>

                {/* Stage Info */}
                <div className="flex-1 min-w-0">
                  <div
                    className={`text-xs font-semibold ${
                      isActive
                        ? "text-brand-900"
                        : isCompleted
                        ? "text-slateText-primary"
                        : "text-slateText-muted"
                    }`}
                  >
                    {stage.label}
                  </div>
                  {isActive && (
                    <div className="text-[11px] text-brand-800/80 mt-0.5 leading-snug animate-fade-in">
                      {stage.detail}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Privacy reminder footer */}
        <div className="text-center pt-2 border-t border-surface-border/60">
          <p className="text-[11px] text-slateText-muted">
            Your document stays private • Grounded in peer-reviewed medical guidelines
          </p>
        </div>
      </div>
    </div>
  );
}
