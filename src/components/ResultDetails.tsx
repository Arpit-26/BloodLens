import React from "react";
import { LabResult, SourceCitation as SourceCitationType } from "@/types/report";
import { SourceCitation } from "./SourceCitation";
import { MessageSquareText, HelpCircle, Activity, Stethoscope, AlertCircle, ArrowUpRight } from "lucide-react";

interface ResultDetailsProps {
  result: LabResult;
  sources: SourceCitationType[];
  onAskAboutTest?: (testName: string) => void;
}

export function ResultDetails({ result, sources, onAskAboutTest }: ResultDetailsProps) {
  // Resolve relevant citations
  const relevantSources = sources.filter((s) => result.sourceIds.includes(s.id));

  return (
    <div className="pt-4 border-t border-surface-border mt-4 space-y-5 text-left animate-fade-in">
      {/* Metrics Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 bg-surface-muted/60 rounded-xl border border-surface-border">
        <div>
          <div className="text-[11px] uppercase tracking-wider font-semibold text-slateText-muted mb-0.5">
            Your Result
          </div>
          <div className="text-xl font-bold text-slateText-primary flex items-baseline gap-1.5">
            <span>{result.value}</span>
            <span className="text-xs font-normal text-slateText-secondary">{result.unit}</span>
          </div>
        </div>

        <div>
          <div className="text-[11px] uppercase tracking-wider font-semibold text-slateText-muted mb-0.5">
            Report Reference Range
          </div>
          <div className="text-sm font-semibold text-slateText-primary mt-1">
            {result.referenceText}
          </div>
          <div className="text-[11px] text-slateText-muted mt-0.5">
            Printed by laboratory for your demographic profile
          </div>
        </div>
      </div>

      {/* Structured Educational Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* What this test measures */}
        <div className="p-3.5 rounded-xl border border-surface-border/80 bg-white">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slateText-primary mb-1.5">
            <Activity className="w-3.5 h-3.5 text-brand-700" />
            <span>What this test measures</span>
          </div>
          <p className="text-xs sm:text-sm text-slateText-secondary leading-relaxed">
            {result.measures}
          </p>
        </div>

        {/* What this result means */}
        <div className="p-3.5 rounded-xl border border-surface-border/80 bg-white">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slateText-primary mb-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-brand-700" />
            <span>What this result means</span>
          </div>
          <p className="text-xs sm:text-sm text-slateText-secondary leading-relaxed">
            {result.resultMeaning}
          </p>
        </div>

        {/* Why it may matter */}
        <div className="p-3.5 rounded-xl border border-surface-border/80 bg-white">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slateText-primary mb-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-brand-700" />
            <span>Why it may matter</span>
          </div>
          <p className="text-xs sm:text-sm text-slateText-secondary leading-relaxed">
            {result.clinicalSignificance}
          </p>
        </div>

        {/* What to discuss with a healthcare professional */}
        <div className="p-3.5 rounded-xl border border-brand-200/60 bg-brand-50/30">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-brand-900 mb-1.5">
            <Stethoscope className="w-3.5 h-3.5 text-brand-700" />
            <span>What to discuss with a healthcare professional</span>
          </div>
          <p className="text-xs sm:text-sm text-slateText-secondary leading-relaxed">
            {result.discussPrompt}
          </p>
        </div>
      </div>

      {/* Sources / Evidence Citations */}
      {relevantSources.length > 0 && (
        <div className="pt-2">
          <div className="flex items-center justify-between mb-2.5">
            <div className="text-xs font-semibold text-slateText-muted uppercase tracking-wider">
              Trusted Sources & Reference Guidelines ({relevantSources.length})
            </div>
            <span className="text-[11px] text-slateText-muted">
              Peer-reviewed evidence
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {relevantSources.map((source) => (
              <SourceCitation key={source.id} citation={source} compact={false} />
            ))}
          </div>
        </div>
      )}

      {/* Ask Question About This Test Action */}
      {onAskAboutTest && (
        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onAskAboutTest(result.testName);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-800 bg-brand-50 hover:bg-brand-100 border border-brand-200/80 rounded-lg px-3 py-1.5 transition-colors"
          >
            <MessageSquareText className="w-3.5 h-3.5 text-brand-700" />
            <span>Ask question about {result.testName}</span>
            <ArrowUpRight className="w-3 h-3 text-brand-700/70" />
          </button>
        </div>
      )}
    </div>
  );
}
