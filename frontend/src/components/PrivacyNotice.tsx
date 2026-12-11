import React from "react";
import { ShieldCheck, Info } from "lucide-react";

interface PrivacyNoticeProps {
  variant?: "minimal" | "card";
  className?: string;
}

export function PrivacyNotice({ variant = "minimal", className = "" }: PrivacyNoticeProps) {
  if (variant === "card") {
    return (
      <div
        className={`p-4 rounded-xl border border-surface-border bg-surface-muted/50 text-slateText-secondary text-xs leading-relaxed flex items-start gap-3 ${className}`}
      >
        <ShieldCheck className="w-4 h-4 text-brand-700 shrink-0 mt-0.5" />
        <div>
          <span className="font-medium text-slateText-primary">Privacy & Medical Notice: </span>
          Your document is processed locally in your session. BloodLens provides educational explanations grounded in your laboratory report and trusted medical literature—not a diagnosis or substitute for professional medical care.
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex items-center justify-center gap-1.5 text-xs text-slateText-muted text-center max-w-xl mx-auto ${className}`}
    >
      <Info className="w-3.5 h-3.5 shrink-0 text-slateText-muted/80" />
      <span>
        Educational information only — not a diagnosis or substitute for professional medical care.
      </span>
    </div>
  );
}
