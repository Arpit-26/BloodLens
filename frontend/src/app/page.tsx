import type { Metadata } from "next";
import { BloodLensApp } from "@/components/VeriLabApp";
import { JsonLd } from "@/components/seo/JsonLd";
import { homeFaq } from "@/lib/faq";
import { faqLd, webAppLd } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "BloodLens: Free Blood Test Report Analyzer in Plain English" },
  description: site.description,
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <JsonLd data={[webAppLd(), faqLd(homeFaq)]} />
      <BloodLensApp />
    </>
  );
}
