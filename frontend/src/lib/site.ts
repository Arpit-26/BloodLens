/**
 * Single source of truth for URLs and names used by metadata, JSON-LD,
 * robots.txt, sitemap.xml and the upload/chat components.
 */
const rawApiBase =
  process.env.NEXT_PUBLIC_API_BASE?.trim() ||
  process.env.NEXT_PUBLIC_API_URL?.trim() ||
  "https://bloodlens-r0fg.onrender.com";

export const site = {
  name: "BloodLens",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://blood-lens.vercel.app").replace(/\/$/, ""),
  apiBase: rawApiBase.replace(/\/+$/, ""),
  title: "BloodLens: free blood test report explainer",
  description:
    "Upload your blood test PDF and get every result explained in plain English, checked against the reference ranges printed by your own lab. Free, no sign-up.",
  shortDescription: "Your blood test report, explained in plain English.",
  locale: "en_IN",
  maxUploadMb: 25,
} as const;

export const nav = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/tests", label: "Tests explained" },
  { href: "/features", label: "Features" },
  { href: "/about", label: "About" },
] as const;

export const absoluteUrl = (path = "/") => `${site.url}${path.startsWith("/") ? path : `/${path}`}`;
