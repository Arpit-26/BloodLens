import React from "react";

interface BloodLensLogoProps {
  className?: string;
  iconClassName?: string;
  textClassName?: string;
}

/** Mark: a red cell seen through a lens ring. Wordmark stays real text. */
export function BloodLensLogo({
  className = "",
  iconClassName = "h-8 w-8",
  textClassName = "text-[1.35rem]",
}: BloodLensLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 32 32" aria-hidden="true" className={`shrink-0 ${iconClassName}`}>
        <circle cx="16" cy="16" r="14.5" fill="#fff" stroke="#0C4A43" strokeWidth="2" />
        <ellipse cx="16" cy="16" rx="8.5" ry="6" fill="#C4262E" />
        <ellipse cx="16" cy="16" rx="4" ry="2.6" fill="#8E1B21" />
        <path
          d="M16 1.5v3M16 27.5v3M1.5 16h3M27.5 16h3"
          stroke="#0C4A43"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
      <span className={`display leading-none text-bl-ink ${textClassName}`}>BloodLens</span>
    </span>
  );
}
