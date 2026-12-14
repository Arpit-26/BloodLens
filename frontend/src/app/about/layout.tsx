import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "About BloodLens: how we explain blood reports",
  description:
    "How BloodLens extracts your lab report in memory, checks every value against your lab's own ranges, and explains results in plain English without diagnosing.",
  path: "/about",
});

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
