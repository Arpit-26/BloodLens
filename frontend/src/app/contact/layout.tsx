import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact BloodLens",
  description:
    "Send feedback, report a blood test parsing discrepancy, or suggest an improvement to BloodLens.",
  path: "/contact",
});

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
