import React from "react";
import { LabResult, SourceCitation as SourceCitationType, ReferenceCategoryItem } from "@/types/report";
import { ResultDetails } from "./ResultDetails";
import { ChevronDown, ChevronUp } from "lucide-react";

interface ResultCardProps {
  result: LabResult;
  sources: SourceCitationType[];
  isExpanded: boolean;
  onToggle: () => void;
  onAskAboutTest?: (testName: string) => void;
}

function formatCategory(cat: ReferenceCategoryItem): string {
  if (cat.high !== undefined && cat.high !== null && (cat.low === undefined || cat.low === null)) {
    const op = cat.operator === "<=" ? "≤" : "<";
    return `${op}${cat.high} — ${cat.name}`;
  }
  if (cat.low !== undefined && cat.low !== null && (cat.high === undefined || cat.high === null)) {
    const op = cat.operator === ">=" ? "≥" : ">";
    return `${op}${cat.low} — ${cat.name}`;
  }
  if (cat.low !== undefined && cat.low !== null && cat.high !== undefined && cat.high !== null) {
    return `${cat.low}–${cat.high} — ${cat.name}`;
  }
  return cat.name;
}

function getActiveCategory(val: number | null, categories: ReferenceCategoryItem[]): ReferenceCategoryItem | null {
  if (val === null || !categories.length) return null;
  for (const cat of categories) {
    if (cat.high !== undefined && cat.high !== null && (cat.low === undefined || cat.low === null)) {
      if (cat.operator === "<=" ? val <= cat.high : val < cat.high) return cat;
    } else if (cat.low !== undefined && cat.low !== null && (cat.high === undefined || cat.high === null)) {
      if (cat.operator === ">=" ? val >= cat.low : val > cat.low) return cat;
    } else if (cat.low !== undefined && cat.low !== null && cat.high !== undefined && cat.high !== null) {
      if (val >= cat.low && val <= cat.high) return cat;
    }
  }
  return null;
}

export function ResultCard({
  result,
  sources,
  isExpanded,
  onToggle,
  onAskAboutTest,
}: ResultCardProps) {
  // Determine normalized status
  const rawStatus = String(result.status || "").toUpperCase();
  const normStatus =
    rawStatus === "HIGH"
      ? "HIGH"
      : rawStatus === "LOW"
      ? "LOW"
      : rawStatus === "WITHIN_RANGE" || rawStatus === "NORMAL"
      ? "WITHIN_RANGE"
      : "UNKNOWN";

  // Check categories and numeric values
  const categories: ReferenceCategoryItem[] =
    result.reference?.categories || result.referenceCategories || [];
  const hasCategories = Array.isArray(categories) && categories.length > 0;

  // Numeric value parsing
  const numVal =
    result.result?.numeric !== null && result.result?.numeric !== undefined
      ? result.result.numeric
      : typeof result.value === "number"
      ? result.value
      : null;

  const activeCategory = hasCategories ? getActiveCategory(numVal, categories) : null;

  // Reference bounds for visual bar (only when pure numeric range, NEVER manufactured from categories)
  const refLow = result.reference?.low ?? result.referenceLow;
  const refHigh = result.reference?.high ?? result.referenceHigh;

  const hasRangeBounds =
    !hasCategories &&
    numVal !== null &&
    refLow !== null &&
    refLow !== undefined &&
    refHigh !== null &&
    refHigh !== undefined &&
    refHigh > refLow;

  // Reference language based strictly on reference type (BUG 4)
  const supportText =
    normStatus === "WITHIN_RANGE"
      ? hasCategories
        ? "Within the reference categories reported by the laboratory."
        : "Within the reference range reported by the laboratory."
      : normStatus === "HIGH"
      ? hasCategories
        ? "Elevated relative to the reference categories reported by the laboratory."
        : "Above the reference range reported by the laboratory."
      : normStatus === "LOW"
      ? hasCategories
        ? "Below the reference categories reported by the laboratory."
        : "Below the reference range reported by the laboratory."
      : "The report does not provide enough reference information to classify this result.";

  // Status badge config
  const statusConfig = {
    WITHIN_RANGE: {
      label: "Within range",
      badgeClass: "bg-status-normalBg text-status-normalText border-status-normalBorder",
      dotClass: "bg-status-normalDot",
      supportText,
    },
    HIGH: {
      label: "High",
      badgeClass: "bg-status-highBg text-status-highText border-status-highBorder",
      dotClass: "bg-status-highDot",
      supportText,
    },
    LOW: {
      label: "Low",
      badgeClass: "bg-status-lowBg text-status-lowText border-status-lowBorder",
      dotClass: "bg-status-lowDot",
      supportText,
    },
    UNKNOWN: {
      label: "Unable to determine",
      badgeClass: "bg-status-unknownBg text-status-unknownText border-status-unknownBorder",
      dotClass: "bg-status-unknownDot",
      supportText,
    },
  }[normStatus];

  // Display Name: result.name.display strictly
  const displayName = result.name?.display || result.testNameDisplay || result.testName || "Unknown Test";
  const sourceMarker = result.name?.source_marker || result.sourceMarker;
  const panel = result.context?.panel || result.category;

  // Unit: result.unit.normalized fallback result.unit.raw
  const unitStr =
    typeof result.unit === "object" && result.unit !== null
      ? (result.unit.normalized || result.unit.raw || "")
      : (result.unitNormalized || result.unitRaw || result.unitText || "");

  // Reference Text: result.reference.raw
  const referenceText = result.reference?.raw || result.referenceText || "Not provided";

  let markerPercent = 50;
  if (hasRangeBounds && refLow !== undefined && refHigh !== undefined && numVal !== null) {
    const rangeSpan = refHigh - refLow;
    const padding = rangeSpan * 0.35;
    const minBound = refLow - padding;
    const maxBound = refHigh + padding;
    const clampedVal = Math.max(minBound, Math.min(maxBound, numVal));
    markerPercent = Math.round(((clampedVal - minBound) / (maxBound - minBound)) * 100);
  }

  // Multi-value observations
  const observations = result.result?.observations || [];
  const hasObservations = observations.length > 1;

  // Single value representation
  const singleValueDisplay =
    numVal !== null
      ? numVal
      : result.result?.text || result.result?.raw || result.value;

  return (
    <div
      onClick={onToggle}
      className={`group rounded-xl border transition-all duration-200 cursor-pointer overflow-hidden text-left ${
        isExpanded
          ? "bg-white border-brand-600/40 shadow-cardHover ring-1 ring-brand-600/20"
          : "bg-white border-surface-border hover:border-surface-borderHover hover:shadow-subtle"
      }`}
    >
      <div className="p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          {/* Left: Visible Name & Panel */}
          <div className="space-y-1 sm:max-w-[50%]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-base font-semibold text-slateText-primary group-hover:text-brand-900 transition-colors">
                {displayName}
              </span>
              {sourceMarker && (
                <span className="text-[10px] font-mono font-medium text-slateText-muted bg-surface-muted px-1.5 py-0.5 rounded border border-surface-border/60">
                  {sourceMarker}
                </span>
              )}
              {panel && (
                <span className="text-[11px] font-medium text-slateText-muted bg-surface-muted px-2 py-0.5 rounded-full border border-surface-border/60">
                  {panel}
                </span>
              )}
            </div>

            {/* Supporting status hint */}
            <p className="text-xs text-slateText-muted leading-relaxed">
              {statusConfig.supportText}
            </p>
          </div>

          {/* Right: Value, Reference Range, Status Badge & Toggle Arrow */}
          <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-6 pt-2 sm:pt-0 border-t sm:border-t-0 border-surface-border/60">
            {/* Value & Reference Range */}
            <div className="text-left sm:text-right">
              {hasObservations ? (
                <div className="space-y-0.5">
                  {observations.map((obs, idx) => (
                    <div key={idx} className="flex items-baseline sm:justify-end gap-1">
                      <span className="text-base sm:text-lg font-bold font-mono text-slateText-primary">
                        {obs.value_numeric ?? obs.value_text}
                      </span>
                      {(obs.unit_normalized || obs.unit_raw) && (
                        <span className="text-xs text-slateText-secondary font-medium">
                          {obs.unit_normalized || obs.unit_raw}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-baseline sm:justify-end gap-1">
                  <span className="text-lg sm:text-xl font-bold font-mono text-slateText-primary">
                    {singleValueDisplay}
                  </span>
                  {unitStr && (
                    <span className="text-xs text-slateText-secondary font-medium">
                      {unitStr}
                    </span>
                  )}
                </div>
              )}
              {hasCategories ? (
                <div className="text-[11px] text-slateText-muted mt-0.5 font-medium">
                  {activeCategory ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-brand-900">
                      Category: {activeCategory.name}
                    </span>
                  ) : (
                    <span>Ref: Categorical cutoffs</span>
                  )}
                </div>
              ) : (
                <div className="text-[11px] text-slateText-muted mt-0.5 font-medium">
                  Ref: {referenceText}
                </div>
              )}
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
                {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Categorical Reference System: Full tiers without artificial interval conversion (BUG 1, 2, 3) */}
        {hasCategories && (
          <div className="mt-3.5 pt-3 border-t border-surface-border/50">
            <div className="flex items-center justify-between text-[11px] text-slateText-muted font-medium mb-1.5">
              <span className="text-slateText-secondary font-semibold">
                Reference categories reported by the laboratory:
              </span>
              {activeCategory && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-brand-50 text-brand-900 border border-brand-200/60">
                  Category: {activeCategory.name}
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat, idx) => {
                const isActive = activeCategory?.name === cat.name;
                return (
                  <span
                    key={idx}
                    className={`text-[11px] px-2.5 py-1 rounded-md font-medium border transition-colors ${
                      isActive
                        ? "bg-brand-100/70 border-brand-400 text-brand-950 font-semibold ring-1 ring-brand-400/30"
                        : "bg-surface-muted/60 border-surface-border/70 text-slateText-secondary"
                    }`}
                  >
                    {formatCategory(cat)}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {/* Visual Range Bar: Only when true numeric reference bounds exist */}
        {hasRangeBounds && refLow !== undefined && refHigh !== undefined && (
          <div className="mt-3.5 pt-3 border-t border-surface-border/50">
            <div className="flex items-center justify-between text-[10px] text-slateText-muted font-medium mb-1">
              <span>Low (&lt;{refLow})</span>
              <span className="text-slateText-secondary font-semibold">
                Reference range reported by the laboratory ({refLow}–{refHigh} {unitStr})
              </span>
              <span>High (&gt;{refHigh})</span>
            </div>

            <div className="relative h-1.5 w-full bg-surface-muted rounded-full overflow-hidden">
              <div className="absolute left-[20%] right-[20%] top-0 bottom-0 bg-emerald-200/70 rounded-full" />
              <div
                className={`absolute top-0 bottom-0 w-2.5 -ml-1 rounded-full ${
                  normStatus === "WITHIN_RANGE"
                    ? "bg-emerald-600"
                    : normStatus === "LOW"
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
