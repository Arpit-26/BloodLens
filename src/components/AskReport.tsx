import React, { useState, useRef, useEffect } from "react";
import { ChatMessage } from "@/types/chat";
import { askReportQuestion } from "@/lib/api/chat";
import { AIResponse } from "./AIResponse";
import { MessageSquare, Send, Sparkles, Loader2 } from "lucide-react";

interface AskReportProps {
  reportId: string;
  prefilledQuestion?: string;
  onClearPrefilled?: () => void;
}

const SUGGESTED_QUESTIONS = [
  "Why is this result high?",
  "What do these results mean?",
  "Which results should I discuss with my doctor?",
  "Explain my CBC simply.",
];

export function AskReport({ reportId, prefilledQuestion, onClearPrefilled }: AskReportProps) {
  const [questionInput, setQuestionInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // If a prefilled question arrives from clicking "Ask about this test"
  useEffect(() => {
    if (prefilledQuestion) {
      setQuestionInput(`What does my ${prefilledQuestion} result mean?`);
      inputRef.current?.focus();
      if (onClearPrefilled) onClearPrefilled();
    }
  }, [prefilledQuestion, onClearPrefilled]);

  const handleSubmit = async (qText?: string) => {
    const textToSend = (qText || questionInput).trim();
    if (!textToSend || isLoading) return;

    setQuestionInput("");
    setIsLoading(true);

    try {
      const response = await askReportQuestion(reportId, textToSend);
      setMessages((prev) => [response.message, ...prev]);
    } catch (err) {
      console.error("Failed to ask question", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChipClick = (suggestion: string) => {
    handleSubmit(suggestion);
  };

  return (
    <section className="rounded-2xl border border-surface-border bg-gradient-to-b from-white to-surface-muted/30 p-5 sm:p-6 shadow-subtle space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-50 border border-brand-200/80 flex items-center justify-center text-brand-700">
              <MessageSquare className="w-4 h-4" />
            </div>
            <h2 className="text-lg font-bold text-slateText-primary tracking-tight">
              Ask about your report
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slateText-secondary mt-1">
            Ask a question about the results in this report. Answers are grounded in your laboratory findings and peer-reviewed medical sources.
          </p>
        </div>
      </div>

      {/* Suggested question chips */}
      <div className="space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slateText-muted flex items-center gap-1.5">
          <Sparkles className="w-3 h-3 text-brand-700" />
          <span>Suggested Questions</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {SUGGESTED_QUESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => handleChipClick(suggestion)}
              disabled={isLoading}
              className="text-xs font-medium text-slateText-secondary hover:text-brand-900 bg-white hover:bg-brand-50/80 border border-surface-border hover:border-brand-200/80 px-3 py-1.5 rounded-lg transition-all duration-150 shadow-subtle disabled:opacity-50 text-left"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>

      {/* Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
        className="flex items-center gap-2"
      >
        <div className="relative flex-1">
          <input
            ref={inputRef}
            type="text"
            value={questionInput}
            onChange={(e) => setQuestionInput(e.target.value)}
            placeholder="e.g. Why is my ALT high, or should I take Vitamin D?"
            disabled={isLoading}
            className="w-full pl-3.5 pr-10 py-2.5 text-xs sm:text-sm bg-white border border-surface-border rounded-xl placeholder-slateText-muted focus:outline-none focus:border-brand-600 focus:ring-1 focus:ring-brand-600/30 transition-shadow disabled:bg-surface-muted"
          />
        </div>
        <button
          type="submit"
          disabled={!questionInput.trim() || isLoading}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slateText-primary text-white text-xs sm:text-sm font-semibold hover:bg-black transition-colors disabled:opacity-40 disabled:cursor-not-allowed shadow-subtle shrink-0"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <span>Ask</span>
              <Send className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </form>

      {/* Loading state indicator */}
      {isLoading && (
        <div className="p-4 rounded-xl border border-dashed border-brand-200 bg-brand-50/30 flex items-center gap-3 text-xs text-brand-900 animate-pulse">
          <Loader2 className="w-4 h-4 animate-spin text-brand-700" />
          <span>Synthesizing answer grounded in your report data and NIH/Medline guidelines...</span>
        </div>
      )}

      {/* Answers Stream */}
      {messages.length > 0 && (
        <div className="space-y-4 pt-2">
          <div className="text-xs font-semibold text-slateText-muted uppercase tracking-wider">
            Responses ({messages.length})
          </div>
          {messages.map((msg) => (
            <AIResponse
              key={msg.id}
              message={msg}
              onFollowUpClick={(suggestion) => handleSubmit(suggestion)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
