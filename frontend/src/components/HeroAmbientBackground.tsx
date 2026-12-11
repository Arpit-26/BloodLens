import React from "react";

interface FlatRbcProps {
  x: number;
  y: number;
  rx: number;
  ry: number;
  rotate: number;
  driftClass: string;
  delay?: string;
  opacity?: number;
  distant?: boolean;
}

function FlatRbc({
  x,
  y,
  rx,
  ry,
  rotate,
  driftClass,
  delay,
  opacity = 0.72,
  distant = false,
}: FlatRbcProps) {
  return (
    <g
      className={driftClass}
      style={{
        transformOrigin: `${x}px ${y}px`,
        animationDelay: delay,
      }}
      filter={distant ? "url(#blFarCellGlow)" : "url(#blFlatRbcGlow)"}
      opacity={opacity}
    >
      <g transform={`translate(${x}, ${y}) rotate(${rotate})`}>
        {/* Flat glowing transparent erythrocyte silhouette */}
        <ellipse
          cx="0"
          cy="0"
          rx={rx}
          ry={ry}
          fill="rgba(185, 28, 28, 0.16)"
          stroke="rgba(185, 28, 28, 0.34)"
          strokeWidth="1"
        />
        {/* Flat inner biconcave center ring */}
        <ellipse
          cx="0"
          cy="0"
          rx={rx * 0.48}
          ry={ry * 0.45}
          fill="rgba(127, 29, 29, 0.15)"
        />
      </g>
    </g>
  );
}

interface FlatWbcProps {
  x: number;
  y: number;
  r: number;
  rotate: number;
  driftClass: string;
  delay?: string;
  opacity?: number;
  distant?: boolean;
  bilobed?: boolean;
}

function FlatWbc({
  x,
  y,
  r,
  rotate,
  driftClass,
  delay,
  opacity = 0.72,
  distant = false,
  bilobed = false,
}: FlatWbcProps) {
  return (
    <g
      className={driftClass}
      style={{
        transformOrigin: `${x}px ${y}px`,
        animationDelay: delay,
      }}
      filter={distant ? "url(#blFarCellGlow)" : "url(#blFlatWbcGlow)"}
      opacity={opacity}
    >
      <g transform={`translate(${x}, ${y}) rotate(${rotate})`}>
        {/* Flat glowing transparent leukocyte membrane */}
        <circle
          cx="0"
          cy="0"
          r={r}
          fill="rgba(204, 251, 241, 0.24)"
          stroke="rgba(15, 118, 110, 0.32)"
          strokeWidth="1"
        />
        {/* Flat translucent multi-lobed nucleus */}
        {bilobed ? (
          <>
            <ellipse
              cx={-r * 0.2}
              cy="0"
              rx={r * 0.32}
              ry={r * 0.42}
              transform={`rotate(-14 ${-r * 0.2} 0)`}
              fill="rgba(13, 92, 88, 0.22)"
            />
            <ellipse
              cx={r * 0.22}
              cy={r * 0.08}
              rx={r * 0.26}
              ry={r * 0.34}
              transform={`rotate(18 ${r * 0.22} ${r * 0.08})`}
              fill="rgba(13, 92, 88, 0.22)"
            />
          </>
        ) : (
          <>
            <circle cx={-r * 0.24} cy={-r * 0.12} r={r * 0.24} fill="rgba(13, 92, 88, 0.22)" />
            <circle cx={r * 0.24} cy={-r * 0.16} r={r * 0.21} fill="rgba(13, 92, 88, 0.22)" />
            <circle cx={r * 0.04} cy={r * 0.24} r={r * 0.23} fill="rgba(13, 92, 88, 0.22)" />
          </>
        )}
      </g>
    </g>
  );
}

export function HeroAmbientBackground() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Subtle clinical pearl backdrop with deep understated arterial & venous tint */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(155deg, rgba(248, 244, 244, 0.95) 0%, rgba(247, 250, 252, 0.98) 54%, rgba(240, 245, 252, 0.94) 100%)",
        }}
      />

      {/* Breathing arterial & venous atmospheric washes */}
      <div
        className="bl-aura-breathe absolute -top-28 -left-24 h-[460px] w-[460px] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(127, 29, 29, 0.13) 0%, rgba(153, 27, 27, 0.05) 50%, rgba(127, 29, 29, 0) 74%)",
        }}
      />
      <div
        className="bl-aura-breathe-alt absolute -bottom-28 -right-24 h-[500px] w-[500px] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(30, 58, 138, 0.15) 0%, rgba(29, 78, 216, 0.06) 52%, rgba(30, 58, 138, 0) 75%)",
        }}
      />

      {/* Anatomical Glass Capillary Ribbons & Distant Flat Glowing Blood Cells */}
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1440 720"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          {/* Oxygenated arterial blood-red glass ribbon */}
          <linearGradient id="blArterialBlood" x1="0%" y1="15%" x2="100%" y2="85%">
            <stop offset="0%" stopColor="#7F1D1D" stopOpacity="0.16" />
            <stop offset="28%" stopColor="#991B1B" stopOpacity="0.34" />
            <stop offset="56%" stopColor="#B91C1C" stopOpacity="0.28" />
            <stop offset="84%" stopColor="#7F1D1D" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#450A0A" stopOpacity="0.14" />
          </linearGradient>

          {/* Deoxygenated venous blood (deep anatomical blue) glass ribbon */}
          <linearGradient id="blVenousBlood" x1="0%" y1="80%" x2="100%" y2="20%">
            <stop offset="0%" stopColor="#172554" stopOpacity="0.18" />
            <stop offset="35%" stopColor="#1E3A8A" stopOpacity="0.34" />
            <stop offset="68%" stopColor="#1D4ED8" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#0F2942" stopOpacity="0.18" />
          </linearGradient>

          {/* Fine capillary connecting filament */}
          <linearGradient id="blCapillaryFilament" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7F1D1D" stopOpacity="0.06" />
            <stop offset="50%" stopColor="#991B1B" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#1E3A8A" stopOpacity="0.12" />
          </linearGradient>

          {/* Seamless center radial veil behind upload card */}
          <radialGradient id="blCenterVeil" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F7FAFC" stopOpacity="0.72" />
            <stop offset="55%" stopColor="#F7FAFC" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#F7FAFC" stopOpacity="0" />
          </radialGradient>

          {/* Subtle luminous glow for blood vessels */}
          <filter id="blVesselGlow" x="-15%" y="-30%" width="130%" height="160%">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Soft glowing aura for flat transparent RBCs */}
          <filter id="blFlatRbcGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="rbcHalo" />
            <feColorMatrix
              in="rbcHalo"
              type="matrix"
              values="1 0 0 0 0.35  0 0.05 0 0 0  0 0 0.05 0 0  0 0 0 0.55 0"
              result="crimsonHalo"
            />
            <feMerge>
              <feMergeNode in="crimsonHalo" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Soft glowing aura for flat transparent WBCs */}
          <filter id="blFlatWbcGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4.5" result="wbcHalo" />
            <feColorMatrix
              in="wbcHalo"
              type="matrix"
              values="0.2 0 0 0 0  0 0.8 0 0 0.25  0 0 0.8 0 0.25  0 0 0 0.55 0"
              result="tealHalo"
            />
            <feMerge>
              <feMergeNode in="tealHalo" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Far-distance depth blur + ambient glow */}
          <filter id="blFarCellGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.4" result="softBody" />
            <feGaussianBlur in="softBody" stdDeviation="3.5" result="softAura" />
            <feMerge>
              <feMergeNode in="softAura" />
              <feMergeNode in="softBody" />
            </feMerge>
          </filter>
        </defs>

        {/* === DISTANT FLAT GLOWING TRANSPARENT RBCs & WBCs FLOATING EVERYWHERE === */}
        {/* Placed deep behind the capillary ribbons and center veil so they feel far away */}

        {/* Upper-left & top band */}
        <FlatRbc x={295} y={88} rx={15} ry={10} rotate={-22} driftClass="bl-cell-drift-a" delay="-1s" opacity={0.78} />
        <FlatWbc x={410} y={128} r={14} rotate={12} driftClass="bl-cell-drift-b" delay="-4s" opacity={0.72} distant />
        <FlatRbc x={565} y={64} rx={12} ry={8} rotate={18} driftClass="bl-cell-drift-d" delay="-7s" opacity={0.65} distant />
        <FlatWbc x={875} y={68} r={13} rotate={-15} driftClass="bl-cell-drift-c" delay="-3s" opacity={0.68} distant bilobed />
        <FlatRbc x={1025} y={118} rx={16} ry={11} rotate={-14} driftClass="bl-cell-drift-a" delay="-9s" opacity={0.76} />
        <FlatWbc x={1155} y={86} r={15} rotate={24} driftClass="bl-cell-drift-b" delay="-6s" opacity={0.75} />

        {/* Left & right visible margins (within 1024-1440 viewports) */}
        <FlatWbc x={235} y={248} r={16} rotate={-8} driftClass="bl-cell-drift-c" delay="-2s" opacity={0.76} bilobed />
        <FlatRbc x={340} y={335} rx={13} ry={9} rotate={26} driftClass="bl-cell-drift-d" delay="-11s" opacity={0.66} distant />
        <FlatRbc x={265} y={445} rx={17} ry={11.5} rotate={-16} driftClass="bl-cell-drift-a" delay="-5s" opacity={0.78} />
        <FlatWbc x={355} y={565} r={14} rotate={16} driftClass="bl-cell-drift-b" delay="-8s" opacity={0.74} />

        <FlatRbc x={1120} y={265} rx={14} ry={9.5} rotate={-28} driftClass="bl-cell-drift-d" delay="-3s" opacity={0.72} distant />
        <FlatWbc x={1210} y={348} r={16} rotate={14} driftClass="bl-cell-drift-a" delay="-12s" opacity={0.78} />
        <FlatRbc x={1145} y={452} rx={16} ry={11} rotate={20} driftClass="bl-cell-drift-c" delay="-6s" opacity={0.78} />
        <FlatWbc x={1065} y={585} r={13} rotate={-20} driftClass="bl-cell-drift-b" delay="-10s" opacity={0.7} distant bilobed />

        {/* Subtle far-field cells visible even around upper/lower central zones */}
        <FlatRbc x={485} y={640} rx={14} ry={9.5} rotate={12} driftClass="bl-cell-drift-c" delay="-4s" opacity={0.7} distant />
        <FlatWbc x={945} y={648} r={14} rotate={10} driftClass="bl-cell-drift-d" delay="-9s" opacity={0.7} />
        <FlatRbc x={720} y={665} rx={13} ry={9} rotate={-10} driftClass="bl-cell-drift-a" delay="-14s" opacity={0.64} distant />
        <FlatRbc x={165} y={165} rx={15} ry={10} rotate={-18} driftClass="bl-cell-drift-b" delay="-7s" opacity={0.72} />
        <FlatWbc x={1285} y={205} r={15} rotate={-12} driftClass="bl-cell-drift-c" delay="-1s" opacity={0.72} bilobed />
        <FlatRbc x={1265} y={595} rx={15} ry={10} rotate={24} driftClass="bl-cell-drift-d" delay="-5s" opacity={0.72} />

        {/* === ANATOMICAL GLASS CAPILLARY RIBBONS === */}

        {/* Upper Oxygenated Arterial Blood Vessel Ribbon */}
        <g className="bl-ribbon-glide" filter="url(#blVesselGlow)">
          <path
            d="M -90 225 C 185 75, 425 325, 745 162 C 1035 16, 1265 186, 1540 94"
            stroke="url(#blArterialBlood)"
            strokeWidth="34"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M -90 225 C 185 75, 425 325, 745 162 C 1035 16, 1265 186, 1540 94"
            stroke="rgba(255, 255, 255, 0.22)"
            strokeWidth="11"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M -90 212 C 185 62, 425 312, 745 149 C 1035 3, 1265 173, 1540 81"
            stroke="rgba(255, 255, 255, 0.72)"
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M -90 238 C 185 88, 425 338, 745 175 C 1035 29, 1265 199, 1540 107"
            stroke="rgba(127, 29, 29, 0.28)"
            strokeWidth="1.1"
            strokeLinecap="round"
            fill="none"
          />
        </g>

        {/* Lower Deoxygenated Venous Blood Vessel Ribbon (Bluish) */}
        <g className="bl-ribbon-glide-alt" filter="url(#blVesselGlow)">
          <path
            d="M -80 515 C 240 645, 520 385, 825 532 C 1085 656, 1280 468, 1540 534"
            stroke="url(#blVenousBlood)"
            strokeWidth="36"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M -80 515 C 240 645, 520 385, 825 532 C 1085 656, 1280 468, 1540 534"
            stroke="rgba(255, 255, 255, 0.18)"
            strokeWidth="11"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M -80 501 C 240 631, 520 371, 825 518 C 1085 642, 1280 454, 1540 520"
            stroke="rgba(255, 255, 255, 0.7)"
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M -80 529 C 240 659, 520 399, 825 546 C 1085 670, 1280 482, 1540 548"
            stroke="rgba(30, 58, 138, 0.34)"
            strokeWidth="1.1"
            strokeLinecap="round"
            fill="none"
          />
        </g>

        {/* Secondary fine capillary filament */}
        <g className="bl-ribbon-glide" style={{ animationDelay: "-5s" }}>
          <path
            d="M -60 365 C 260 284, 540 442, 860 330 C 1130 236, 1320 374, 1520 306"
            stroke="url(#blCapillaryFilament)"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
          />
        </g>

        {/* Seamless central readability veil behind upload card */}
        <ellipse cx="720" cy="360" rx="450" ry="290" fill="url(#blCenterVeil)" />
      </svg>

      {/* Subtle diagonal glass sheen sweep */}
      <div
        className="bl-glass-sheen absolute inset-y-0 w-64"
        style={{
          background:
            "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.34) 50%, rgba(255,255,255,0) 100%)",
        }}
      />

      {/* Seamless vertical fade into the Operational Workflow section below */}
      <div
        className="absolute inset-x-0 bottom-0 h-20"
        style={{
          background:
            "linear-gradient(to bottom, rgba(247, 250, 252, 0) 0%, #f7fafc 100%)",
        }}
      />
    </div>
  );
}
