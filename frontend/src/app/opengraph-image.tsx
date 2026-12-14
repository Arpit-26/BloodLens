import { ImageResponse } from "next/og";

export const alt = "BloodLens: your blood test report, explained in plain English";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const cells = [
  { x: 820, y: 120, r: 70, o: 1 },
  { x: 990, y: 260, r: 92, o: 1 },
  { x: 860, y: 430, r: 80, o: 0.95 },
  { x: 1080, y: 500, r: 60, o: 0.6 },
  { x: 720, y: 300, r: 48, o: 0.45 },
  { x: 1110, y: 90, r: 44, o: 0.45 },
];

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#ffffff",
          position: "relative",
        }}
      >
        {cells.map((c, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: c.x - c.r,
              top: c.y - c.r * 0.72,
              width: c.r * 2,
              height: c.r * 1.44,
              borderRadius: "50%",
              background:
                "radial-gradient(circle at 50% 50%, #8e1b21 0%, #b3242b 38%, #d0444b 62%, #c4262e 100%)",
              opacity: c.o,
              display: "flex",
            }}
          />
        ))}
        <div
          style={{
            position: "absolute",
            left: 690,
            top: 25,
            width: 580,
            height: 580,
            borderRadius: "50%",
            border: "3px solid #0C4A43",
            display: "flex",
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            padding: "72px 0 0 72px",
            width: 680,
          }}
        >
          <div style={{ fontSize: 34, color: "#0C4A43", fontWeight: 700, display: "flex" }}>
            BloodLens
          </div>
          <div
            style={{
              fontSize: 70,
              lineHeight: 1.02,
              color: "#0C4A43",
              fontWeight: 700,
              marginTop: 70,
              letterSpacing: -2,
              display: "flex",
            }}
          >
            Your blood test report, explained in plain English.
          </div>
          <div style={{ fontSize: 28, color: "#2E3D3A", marginTop: 30, display: "flex" }}>
            Free. No sign-up. Checked against your lab&apos;s own ranges.
          </div>
        </div>
      </div>
    ),
    size,
  );
}
