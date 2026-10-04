import React from "react";
import { LabResult, SourceCitation as SourceCitationType } from "@/types/report";
import { ResultDetails } from "./ResultDetails";
import { ChevronDown, ChevronUp } from "lucide-react";

interface ResultCardProps {
  result: LabResult;
  sources: SourceCitationType[];
  isExpanded: boolean;
  onToggle: () => void;
  onAskAboutTest?: (testName: string) => void;
}

export function ResultCard({
  result,
  sources,
  isExpanded,
  onToggle,
  onAskAboutTest,
}: ResultCardProps) {
  // Status badge config
  const statusConfig = {
    normal: {
      label: "Within range",
      badgeClass: "bg-status-normalBg text-status-normalText border-status-normalBorder",
      dotClass: "bg-status-normalDot",
    },
    low: {
      label: "Low",
      badgeClass: "bg-status-lowBg text-status-lowText border-status-lowBorder",
      dotClass: "bg-status-lowDot",
    },
    high: {
      label: "High",
      badgeClass: "bg-status-highBg text-status-highText border-status-highBorder",
      dotClass: "bg-status-highDot",
    },
    unknown: {
      label: "Unable to determine",
      badgeClass: "bg-status-unknownBg text-status-unknownText border-status-unknownBorder",
      dotClass: "bg-status-unknownDot",
    },
  }[result.status];

  // Calculate position in range for visual bar if numerical
  const numVal = typeof result.value === "number" ? result.value : parseFloat(result.value);
  const hasRangeBounds =
    !isNaN(numVal) &&
    result.referenceLow !== undefined &&
    result.referenceHigh !== undefined &&
    result.referenceHigh > result.referenceLow;

  let markerPercent = 50;
  if (hasRangeBounds && result.referenceLow !== undefined && result.referenceHigh !== undefined) {
    const rangeSpan = result.referenceHigh - result.referenceLow;
    const padding = rangeSpan * 0.35;
    const minBound = result.referenceLow - padding;
    const maxBound = result.referenceHigh + padding;
    const clampedVal = Math.max(minBound, Math.min(maxBound, numVal));
    markerPercent = Math.round(((clampedVal - minBound) / (maxBound - minBound)) * 100);
  }

  return (
    <div
      onClick={onToggle}
      className={`group rounded-xl border transition-all duration-200 cursor-pointer overflow-hidden ${
        isExpanded
          ? "bg-white border-brand-600/40 shadow-cardHover ring-1 ring-brand-600/20"
          : "bg-white border-surface-border hover:border-surface-borderHover hover:shadow-subtle"
      }`}
    >
      <div className="p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          {/* Left: Test Name, Category & Short Explanation */}
          <div className="space-y-1 sm:max-w-[48%]">
            <div className="flex items-center gap-2">
              <span className="text-base font-semibold text-slateText-primary group-hover:text-brand-900 transition-colors">
                {result.testName}
              </span>
              <span className="text-[11px] font-medium text-slateText-muted bg-surface-muted px-2 py-0.5 rounded-full border border-surface-border/60">
                {result.category}
              </span>
            </div>
            <p className="text-xs text-slateText-secondary leading-relaxed">
              {result.shortExplanation}
            </p>
          </div>

          {/* Right: Value, Reference Range, Status Badge & Toggle Arrow */}
          <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-6 pt-2 sm:pt-0 border-t sm:border-t-0 border-surface-border/60">
            {/* Value & Range */}
            <div className="text-left sm:text-right">
              <div className="flex items-baseline sm:justify-end gap-1">
                <span className="text-lg sm:text-xl font-bold font-mono text-slateText-primary">
                  {result.value}
                </span>
                <span className="text-xs text-slateText-secondary font-medium">
                  {result.unit}
                </span>
              </div>
              <div className="text-[11px] text-slateText-muted mt-0.5 font-medium">
                Ref: {result.referenceText}
              </div>
            </div>

            {/* Status Badge */}
            <div className="flex items-center gap-3">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${statusConfig.badgeClass}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${statusConfig.dotClass}`} />
                {statusConfig.label}
              </span>

              {/* Expand/Collapse Chevron */}
              <button
                type="button"
                aria-label={isExpanded ? "Collapse details" : "Expand details"}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-slateText-muted group-hover:text-slateText-primary hover:bg-surface-muted transition-colors"
              >
                {isExpanded ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Subtle Visual Range Bar (visible when collapsed or expanded) */}
        {hasRangeBounds && (
          <div className="mt-3.5 pt-3 border-t border-surface-border/50">
            <div className="flex items-center justify-between text-[10px] text-slateText-muted font-medium mb-1">
              <span>Low (&lt;{result.referenceLow})</span>
              <span className="text-slateText-secondary font-semibold">
                Normal Interval ({result.referenceLow}–{result.referenceHigh} {result.unit})
              </span>
              <span>High (&gt;{result.referenceHigh})</span>
            </div>

            {/* Gradient / segment bar */}
            <div className="relative h-1.5 w-full bg-surface-muted rounded-full overflow-hidden">
              {/* Reference middle range zone */}
              <div className="absolute left-[20%] right-[20%] top-0 bottom-0 bg-emerald-200/70 rounded-full" />
              {/* Value indicator tick */}
              <div
                className={`absolute top-0 bottom-0 w-2.5 -ml-1 rounded-full ${
                  result.status === "normal"
                    ? "bg-emerald-600"
                    : result.status === "low"
                    ? "bg-amber-500"
                    : "bg-rose-500"
                }`}
                style={{ left: `${markerPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Inline Expanded Details */}
        {isExpanded && (
          <ResultDetails
            result={result}
            sources={sources}
            onAskAboutTest={onAskAboutTest}
          />
        )}
      </div>
    </div>
  );
}
