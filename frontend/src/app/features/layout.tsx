import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Features: how BloodLens reads your lab report",
  description:
    "Extraction with page-level provenance, checks against your lab's own ranges, plain-English explanations with MedlinePlus and NIH sources.",
  path: "/features",
});

export default function FeaturesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
