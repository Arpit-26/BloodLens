import type { Metadata } from "next";
import { absoluteUrl, site } from "./site";
import type { FaqItem } from "./faq";
import type { TestPage } from "./tests";

export function pageMetadata({
  title,
  description,
  path,
  noindex = false,
}: {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: site.name,
      locale: site.locale,
      type: "website",
    },
    twitter: { card: "summary_large_image", title, description },
    robots: noindex ? { index: false, follow: true } : undefined,
  };
}

const orgId = `${site.url}/#organization`;
const siteId = `${site.url}/#website`;

export const organizationLd = () => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": orgId,
  name: site.name,
  url: site.url,
  logo: absoluteUrl("/icon.svg"),
  sameAs: [] as string[],
});

export const websiteLd = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": siteId,
  name: site.name,
  url: site.url,
  publisher: { "@id": orgId },
  inLanguage: "en",
});

export const webAppLd = () => ({
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: site.name,
  url: site.url,
  description: site.description,
  applicationCategory: "HealthApplication",
  operatingSystem: "Any (web browser)",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
  featureList: [
    "Reads text-based PDF blood test reports",
    "Compares each result with the reference range printed by the lab",
    "Plain-English explanations with links to MedlinePlus and NIH",
    "Questions to discuss with your doctor",
    "No account required",
  ],
  publisher: { "@id": orgId },
});

export const faqLd = (items: FaqItem[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map((i) => ({
    "@type": "Question",
    name: i.q,
    acceptedAnswer: { "@type": "Answer", text: i.a },
  })),
});

export const breadcrumbLd = (crumbs: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: crumbs.map((c, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: c.name,
    item: absoluteUrl(c.path),
  })),
});

export const testPageLd = (t: TestPage) => ({
  "@context": "https://schema.org",
  "@type": "MedicalWebPage",
  name: `${t.name}: what your result means`,
  url: absoluteUrl(`/tests/${t.slug}`),
  description: t.summary,
  inLanguage: "en",
  isPartOf: { "@id": siteId },
  publisher: { "@id": orgId },
  audience: { "@type": "MedicalAudience", audienceType: "Patient" },
  about: { "@type": "MedicalTest", name: t.name, alternateName: t.otherNames },
  citation: t.sources.map((s) => s.url),
  ...(t.lastReviewed ? { lastReviewed: t.lastReviewed } : {}),
  ...(t.reviewedBy ? { reviewedBy: { "@type": "Person", name: t.reviewedBy } } : {}),
});
