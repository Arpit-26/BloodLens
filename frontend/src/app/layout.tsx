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
  title: "BloodLens | Free Blood Report Analyzing Tool & Diagnostic Clarity",
  description:
    "BloodLens is a free blood report analyzing tool. Upload your blood test or lab report PDF for clear, educational explanations grounded in your laboratory reference ranges.",
  keywords: [
    "free blood report analyzing tool",
    "free blood test analyzer",
    "free lab report explainer",
    "lab report explainer",
    "blood test analyzer",
    "CBC results explained",
    "metabolic panel explanation",
    "clinical diagnostics",
    "reference intervals",
    "private blood report review",
  ],
  openGraph: {
    title: "BloodLens | Free Blood Report Analyzing Tool",
    description:
      "Free blood report analyzing tool that explains your lab results using deterministic reference intervals and trusted clinical citations.",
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
