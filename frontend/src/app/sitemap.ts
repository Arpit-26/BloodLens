import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { tests } from "@/lib/tests";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const page = (
    path: string,
    priority: number,
    changeFrequency: "weekly" | "monthly" = "monthly",
  ) => ({
    url: `${site.url}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  });
  return [
    page("/", 1, "weekly"),
    page("/tests", 0.8, "weekly"),
    // Only medically reviewed test pages are indexable, so only they are listed.
    ...tests.filter((t) => t.reviewedBy).map((t) => page(`/tests/${t.slug}`, 0.8)),
    page("/features", 0.6),
    page("/about", 0.5),
    page("/contact", 0.3),
  ];
}
