import type { Metadata, Viewport } from "next";
import { Instrument_Sans, Plus_Jakarta_Sans, Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { site } from "@/lib/site";
import { organizationLd, websiteLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";

const sans = Instrument_Sans({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-sans",
  display: "swap",
});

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
  metadataBase: new URL(site.url),
  title: { default: site.title, template: "%s | BloodLens" },
  description: site.description,
  applicationName: site.name,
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
    title: site.title,
    description: site.description,
    type: "website",
    siteName: site.name,
    locale: site.locale,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
    },
  },
  formatDetection: { telephone: false },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GSC_VERIFICATION,
    other: process.env.NEXT_PUBLIC_BING_VERIFICATION
      ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_VERIFICATION }
      : undefined,
  },
};

export const viewport: Viewport = {
  themeColor: "#0C4A43",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${plusJakarta.variable} ${inter.variable}`}
    >
      <head>
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2329265962864569"
          crossOrigin="anonymous"
        />
        <link rel="preconnect" href={site.apiBase} crossOrigin="anonymous" />
        <link rel="dns-prefetch" href={site.apiBase} />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0..1,0&icon_names=add_circle,alternate_email,arrow_downward,arrow_forward,article,auto_stories,balance,biotech,block,calculate,cancel,check_circle,check_small,clinical_notes,close,contract,crisis_alert,expand_more,fact_check,file_download,file_upload,folder_open,handshake,health_and_safety,info,library_books,link,lock,lock_clock,manage_search,memory,menu,menu_book,no_accounts,person,priority_high,privacy_tip,progress_activity,psychology_alt,quiz,science,send,shield,speed,terminal,troubleshoot,tune,upload_file,verified,verified_user&display=swap"
        />
        <JsonLd data={[organizationLd(), websiteLd()]} />
      </head>
      <body className="antialiased min-h-screen bg-background text-on-surface font-sans selection:bg-secondary-container selection:text-on-secondary-fixed">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
