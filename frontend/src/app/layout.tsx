import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "BloodLens | Clinical Intelligence & Diagnostic Clarity",
  description:
    "Evidence-grounded, privacy-first lab report explainer. Upload blood test and diagnostic panels for clear, clinical-grade interpretations grounded in your laboratory reference ranges.",
  keywords: [
    "lab report explainer",
    "blood test analyzer",
    "CBC results explained",
    "metabolic panel explanation",
    "clinical diagnostics",
    "reference intervals",
    "HIPAA compliant lab review",
  ],
  openGraph: {
    title: "BloodLens | Clinical Intelligence & Diagnostic Clarity",
    description:
      "Understand your lab results with deterministic reference bounds and trusted clinical citations. Zero data selling, zero unsolicited ads.",
    type: "website",
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${inter.variable}`}>
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
        />
      </head>
      <body className="antialiased min-h-screen bg-background text-on-surface font-sans selection:bg-secondary-container selection:text-on-secondary-fixed">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
