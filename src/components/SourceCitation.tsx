import React from "react";
import { SourceCitation as CitationType } from "@/types/report";
import { ExternalLink, BookOpen } from "lucide-react";

interface SourceCitationProps {
  citation: CitationType;
  compact?: boolean;
}

export function SourceCitation({ citation, compact = false }: SourceCitationProps) {
  return (
    <a
      href={citation.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group block p-3.5 rounded-lg border border-surface-border bg-white hover:border-brand-600/50 hover:shadow-subtle transition-all duration-150 text-left"
    >
      <div className="flex items-start justify-between gap-2 mb-1">
        <div className="flex items-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5 text-brand-700/80 shrink-0" />
          <span className="text-xs font-semibold text-slateText-secondary tracking-wide uppercase">
            {citation.publisher}
          </span>
        </div>
        <ExternalLink className="w-3.5 h-3.5 text-slateText-muted group-hover:text-brand-700 transition-colors shrink-0" />
      </div>

      <div className="font-medium text-sm text-slateText-primary group-hover:text-brand-800 transition-colors">
        {citation.title}
      </div>

      {!compact && citation.summary && (
        <p className="text-xs text-slateText-secondary mt-1.5 line-clamp-2 leading-relaxed">
          {citation.summary}
        </p>
      )}

      {citation.badge && (
        <div className="mt-2 flex items-center gap-2">
          <span className="inline-block text-[10px] font-medium px-2 py-0.5 rounded bg-surface-muted text-slateText-secondary border border-surface-border">
            {citation.badge}
          </span>
          {citation.lastUpdated && (
            <span className="text-[11px] text-slateText-muted">
              {citation.lastUpdated}
            </span>
          )}
        </div>
      )}
    </a>
  );
}
