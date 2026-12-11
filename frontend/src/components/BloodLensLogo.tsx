import React from "react";

interface BloodLensLogoProps {
  className?: string;
  height?: number;
  width?: number;
}

export function BloodLensLogo({
  className = "h-8 w-auto",
  height = 36,
  width = 176,
}: BloodLensLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 260 56"
      width={width}
      height={height}
      fill="none"
      className={className}
      aria-label="BloodLens"
    >
      <defs>
        <linearGradient id="blBadgeGrad" x1="2" y1="10" x2="38" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#12746F" />
          <stop offset="100%" stopColor="#004340" />
        </linearGradient>
        <radialGradient id="blDropGrad" cx="42%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FDA4AF" />
          <stop offset="55%" stopColor="#E11D48" />
          <stop offset="100%" stopColor="#9F1239" />
        </radialGradient>
      </defs>

      {/* Clinical Emblem Badge */}
      <rect x="2" y="10" width="36" height="36" rx="10" fill="url(#blBadgeGrad)" />
      {/* Precision Optical Lens Ring */}
      <circle
        cx="20"
        cy="28"
        r="11.5"
        stroke="#FFFFFF"
        strokeOpacity="0.9"
        strokeWidth="2"
      />
      {/* Stylized Blood Drop Core inside Lens */}
      <path
        d="M20 20.5C20 20.5 25 26 25 29.4C25 32.1614 22.7614 34.4 20 34.4C17.2386 34.4 15 32.1614 15 29.4C15 26 20 20.5 20 20.5Z"
        fill="url(#blDropGrad)"
        stroke="#FFFFFF"
        strokeWidth="1"
      />
      {/* Specular Lens Glint */}
      <circle cx="18.3" cy="28.3" r="1.3" fill="#FFFFFF" fillOpacity="0.9" />
      <circle cx="29" cy="18" r="1.4" fill="#99F6E4" />

      {/* Wordmark */}
      <text
        x="48"
        y="35"
        fontFamily="var(--font-plus-jakarta), Plus Jakarta Sans, Inter, sans-serif"
        fontSize="22"
        fontWeight="700"
        letterSpacing="-0.03em"
        fill="#181C1E"
      >
        Blood<tspan fill="#0D5C58">Lens</tspan>
      </text>
    </svg>
  );
}
