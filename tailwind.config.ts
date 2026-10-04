import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#FBFBFA",
        foreground: "#14171A",
        brand: {
          50: "#F0FDF9",
          100: "#CCFBF1",
          200: "#99F6E4",
          500: "#14B8A6",
          600: "#0D9488",
          700: "#0F766E",
          800: "#115E59",
          900: "#134E4A",
          950: "#042F2E",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          muted: "#F7F7F4",
          subtle: "#F2F2EE",
          border: "#E7E7E2",
          borderHover: "#D6D6CF",
        },
        slateText: {
          primary: "#14171A",
          secondary: "#5C6470",
          muted: "#7D8794",
        },
        status: {
          normalBg: "#F0FDF4",
          normalText: "#166534",
          normalBorder: "#BBF7D0",
          normalDot: "#22C55E",

          lowBg: "#FFFBEB",
          lowText: "#854D0E",
          lowBorder: "#FDE68A",
          lowDot: "#F59E0B",

          highBg: "#FFF1F2",
          highText: "#9F1239",
          highBorder: "#FECDD3",
          highDot: "#F43F5E",

          unknownBg: "#F8FAFC",
          unknownText: "#475569",
          unknownBorder: "#E2E8F0",
          unknownDot: "#94A3B8",
        },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "-apple-system", "sans-serif"],
        mono: ["var(--font-geist-mono)", "monospace"],
      },
      boxShadow: {
        card: "0 1px 3px 0 rgba(0, 0, 0, 0.04), 0 1px 2px -1px rgba(0, 0, 0, 0.04)",
        cardHover: "0 4px 12px 0 rgba(0, 0, 0, 0.06), 0 1px 3px 0 rgba(0, 0, 0, 0.04)",
        subtle: "0 1px 2px 0 rgba(0, 0, 0, 0.03)",
        elevated: "0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.03)",
      },
      animation: {
        "fade-in": "fadeIn 0.25s ease-out forwards",
        "pulse-subtle": "pulseSubtle 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(4px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulseSubtle: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.5" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
