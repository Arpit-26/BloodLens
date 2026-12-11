import React from "react";
import { ChatMessage } from "@/types/chat";
import { SourceCitation } from "./SourceCitation";
import { Sparkles, ShieldAlert, BookOpen, Clock, ArrowRight } from "lucide-react";

interface AIResponseProps {
  message: ChatMessage;
  onFollowUpClick?: (suggestion: string) => void;
}

export function AIResponse({ message, onFollowUpClick }: AIResponseProps) {
  return (
    <div className="rounded-xl border border-surface-border bg-white p-4 sm:p-5 space-y-4 shadow-subtle animate-fade-in">
      {/* Question Header */}
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-surface-border/60">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-brand-50 border border-brand-200/80 flex items-center justify-center shrink-0">
            <Sparkles className="w-3.5 h-3.5 text-brand-700" />
          </div>
          <span className="font-semibold text-sm sm:text-base text-slateText-primary">
            {message.question}
          </span>
        </div>
        <div className="flex items-center gap-1 text-[11px] text-slateText-muted shrink-0">
          <Clock className="w-3 h-3" />
          <span>{message.timestamp}</span>
        </div>
      </div>

      {/* Structured Sections */}

      {/* 1. Explanation */}
      <div className="space-y-1.5">
        <div className="text-[11px] uppercase tracking-wider font-semibold text-slateText-muted">
          Report-Grounded Explanation
        </div>
        <div className="text-xs sm:text-sm text-slateText-secondary leading-relaxed whitespace-pre-line bg-surface-muted/30 p-3.5 rounded-lg border border-surface-border/40">
          {message.explanation}
        </div>
      </div>

      {/* 2. Evidence / Sources */}
      {message.evidenceCitations && message.evidenceCitations.length > 0 && (
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider font-semibold text-slateText-muted">
              <BookOpen className="w-3.5 h-3.5 text-brand-700" />
              <span>Evidence & Medical Sources ({message.evidenceCitations.length})</span>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {message.evidenceCitations.map((cit) => (
              <SourceCitation key={cit.id} citation={cit} compact={true} />
            ))}
          </div>
        </div>
      )}

      {/* 3. Important Limitation */}
      <div className="p-3 rounded-lg bg-surface-muted/70 border border-surface-border/80 flex items-start gap-2 text-xs text-slateText-secondary">
        <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-slateText-primary">Important limitation: </span>
          {message.importantLimitation}
        </div>
      </div>

      {/* Follow-up suggestion chips */}
      {message.followUpSuggestions && message.followUpSuggestions.length > 0 && (
        <div className="pt-2 border-t border-surface-border/60">
          <div className="text-[11px] font-semibold text-slateText-muted mb-2">
            Suggested follow-up questions:
          </div>
          <div className="flex flex-wrap gap-1.5">
            {message.followUpSuggestions.map((suggestion, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onFollowUpClick && onFollowUpClick(suggestion)}
                className="inline-flex items-center gap-1 text-xs text-slateText-secondary bg-surface-muted hover:bg-brand-50 hover:text-brand-900 border border-surface-border hover:border-brand-200/80 px-2.5 py-1 rounded-full transition-colors"
              >
                <span>{suggestion}</span>
                <ArrowRight className="w-3 h-3 text-slateText-muted" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
