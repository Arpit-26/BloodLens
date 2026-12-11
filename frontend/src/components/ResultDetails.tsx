import React from "react";
import { LabResult, SourceCitation as SourceCitationType, ReferenceCategoryItem } from "@/types/report";
import { SourceCitation } from "./SourceCitation";
import { MessageSquareText, Activity, Stethoscope, FileText } from "lucide-react";

interface ResultDetailsProps {
  result: LabResult;
  sources: SourceCitationType[];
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

export function ResultDetails({ result, sources, onAskAboutTest }: ResultDetailsProps) {
  // Resolve relevant citations
  const relevantSources = sources.filter((s) => (result.sourceIds || []).includes(s.id));

  const displayName = result.name?.display || result.testNameDisplay || result.testName || "Unknown Test";
  const rawName = result.name?.raw || result.testNameRaw;
  const unitStr =
    typeof result.unit === "object" && result.unit !== null
      ? (result.unit.normalized || result.unit.raw || "")
      : (result.unitNormalized || result.unitRaw || result.unitText || "");
  const referenceText = result.reference?.raw || result.referenceText || "Not provided";
  
  const numVal =
    result.result?.numeric !== null && result.result?.numeric !== undefined
      ? result.result.numeric
      : typeof result.value === "number"
      ? result.value
      : null;

  const displayVal =
    numVal !== null
      ? numVal
      : result.result?.text || result.result?.raw || result.value;

  const rawStatus = String(result.status || "").toUpperCase();
  const normStatus =
    rawStatus === "HIGH"
      ? "HIGH"
      : rawStatus === "LOW"
      ? "LOW"
      : rawStatus === "WITHIN_RANGE" || rawStatus === "NORMAL"
      ? "WITHIN_RANGE"
      : "UNKNOWN";

  // Categorical vs Numeric Reference parsing
  const categories: ReferenceCategoryItem[] =
    result.reference?.categories || result.referenceCategories || [];
  const hasCategories = Array.isArray(categories) && categories.length > 0;
  const activeCategory = hasCategories ? getActiveCategory(numVal, categories) : null;

  const refLow = result.reference?.low ?? result.referenceLow;
  const refHigh = result.reference?.high ?? result.referenceHigh;
  const hasRangeBounds = !hasCategories && refLow !== null && refLow !== undefined && refHigh !== null && refHigh !== undefined;

  // Language based strictly on reference type (BUG 4)
  const referenceHeader = hasCategories
    ? "Reference categories reported by the laboratory"
    : hasRangeBounds
    ? "Reference range reported by the laboratory"
    : "Reference Information";

  const referenceSubtext = hasCategories
    ? "Categorical criteria as printed on the uploaded laboratory report"
    : hasRangeBounds
    ? "As printed on the uploaded laboratory report"
    : "The report does not provide enough reference information to classify this result.";

  const statusExplanation =
    normStatus === "WITHIN_RANGE"
      ? hasCategories
        ? "This result falls within the acceptable reference categories reported by the laboratory."
        : "This result falls within the reference range reported by the laboratory."
      : normStatus === "HIGH"
      ? hasCategories
        ? "This result is elevated relative to the reference categories reported by the laboratory."
        : "This result is above the reference range reported by the laboratory."
      : normStatus === "LOW"
      ? hasCategories
        ? "This result is below the reference categories reported by the laboratory."
        : "This result is below the reference range reported by the laboratory."
      : "The report does not provide enough reference information to classify this result.";

  return (
    <div className="pt-4 border-t border-surface-border mt-4 space-y-5 text-left animate-fade-in">
      {/* Metrics Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 bg-surface-muted/60 rounded-xl border border-surface-border">
        <div>
          <div className="text-[11px] uppercase tracking-wider font-semibold text-slateText-muted mb-0.5">
            Reported Value
          </div>
          <div className="text-xl font-bold text-slateText-primary flex items-baseline gap-1.5 font-mono">
            <span>{displayVal}</span>
            {unitStr && <span className="text-xs font-normal text-slateText-secondary">{unitStr}</span>}
          </div>
          {activeCategory && (
            <div className="text-xs font-semibold text-brand-900 mt-1">
              Evaluated Category: {activeCategory.name}
            </div>
          )}
        </div>

        <div>
          <div className="text-[11px] uppercase tracking-wider font-semibold text-slateText-muted mb-0.5">
            {referenceHeader}
          </div>
          {hasCategories ? (
            <div className="mt-2 space-y-1">
              {categories.map((cat, idx) => {
                const isActive = activeCategory?.name === cat.name;
                return (
                  <div
                    key={idx}
                    className={`flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg border ${
                      isActive
                        ? "bg-brand-50 border-brand-300 font-semibold text-brand-950 ring-1 ring-brand-300/40"
                        : "bg-white/80 border-surface-border/60 text-slateText-secondary"
                    }`}
                  >
                    <span>{formatCategory(cat)}</span>
                    {isActive && (
                      <span className="text-[10px] font-bold text-brand-700 bg-brand-100/90 px-1.5 py-0.5 rounded">
                        Current Category
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          ) : hasRangeBounds ? (
            <div className="text-sm font-semibold text-slateText-primary mt-1">
              {refLow} – {refHigh} {unitStr}
            </div>
          ) : (
            <div className="text-sm font-semibold text-slateText-secondary mt-1">
              {referenceText !== "Not provided" ? referenceText : "The report does not provide enough reference information to classify this result."}
            </div>
          )}
          <div className="text-[11px] text-slateText-muted mt-1.5">
            {referenceSubtext}
          </div>
        </div>
      </div>

      {/* Educational & Status Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Status Meaning */}
        <div className="p-3.5 rounded-xl border border-surface-border/80 bg-white">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slateText-primary mb-1.5">
            <Activity className="w-3.5 h-3.5 text-brand-700" />
            <span>Classification details</span>
          </div>
          <p className="text-xs sm:text-sm text-slateText-secondary leading-relaxed">
            {statusExplanation}
          </p>
        </div>

        {/* What to discuss with healthcare provider */}
        <div className="p-3.5 rounded-xl border border-brand-200/60 bg-brand-50/30">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-brand-900 mb-1.5">
            <Stethoscope className="w-3.5 h-3.5 text-brand-700" />
            <span>Doctor discussion point</span>
          </div>
          <p className="text-xs sm:text-sm text-slateText-secondary leading-relaxed">
            Ask your physician how your {displayName} result ({displayVal}{unitStr ? ` ${unitStr}` : ""}) relates to your symptoms, medications, and prior baseline.
          </p>
        </div>
      </div>

      {/* Provenance & Technical Audit Information */}
      {result.provenance && (
        <div className="p-3.5 rounded-xl bg-surface-muted/40 border border-surface-border/70 text-xs text-slateText-secondary space-y-1.5">
          <div className="flex items-center gap-1.5 text-slateText-primary font-semibold text-[11px] uppercase tracking-wider">
            <FileText className="w-3.5 h-3.5 text-slateText-muted" />
            <span>Extraction Provenance & Source Text</span>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slateText-muted">
            <span>Page: {result.provenance.page}</span>
            <span>Method: {result.provenance.method}</span>
            <span>Confidence: {(result.provenance.confidence * 100).toFixed(0)}%</span>
            {rawName && rawName !== displayName && <span>Report label: &quot;{rawName}&quot;</span>}
          </div>
          {result.provenance.source_text && (
            <div className="font-mono text-[11px] text-slateText-muted bg-white/80 p-2 rounded border border-surface-border/50 truncate">
              {result.provenance.source_text}
            </div>
          )}
        </div>
      )}

      {/* Trusted Medical Sources */}
      {relevantSources.length > 0 && (
        <div className="pt-2">
          <div className="flex items-center justify-between mb-2.5">
            <div className="text-xs font-semibold text-slateText-muted uppercase tracking-wider">
              Trusted medical sources ({relevantSources.length})
            </div>
            <span className="text-[11px] text-slateText-muted">
              Evidence references
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {relevantSources.map((source) => (
              <SourceCitation key={source.id} citation={source} />
            ))}
          </div>
        </div>
      )}

      {/* Action / Ask about this specific test */}
      {onAskAboutTest && (
        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={() => onAskAboutTest(displayName)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-brand-900 bg-brand-50 border border-brand-200/70 hover:bg-brand-100/70 transition-colors"
          >
            <MessageSquareText className="w-3.5 h-3.5" />
            <span>Ask question about {displayName}</span>
          </button>
        </div>
      )}
    </div>
  );
}
