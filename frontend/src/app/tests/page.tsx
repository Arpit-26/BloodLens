import Link from "next/link";
import { tests } from "@/lib/tests";
import { pageMetadata, breadcrumbLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata = pageMetadata({
  title: "Blood tests explained in plain English",
  description:
    "What common blood tests measure and how to read your result: HbA1c, vitamin D, ALT (SGPT), TSH and more, with links to MedlinePlus and NIH.",
  path: "/tests",
});

export default function TestsIndexPage() {
  const groups = Array.from(new Set(tests.map((t) => t.panel)));
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1">
        <JsonLd
          data={breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Tests explained", path: "/tests" },
          ])}
        />
        <div className="mx-auto max-w-bl px-5 py-14 sm:px-8 lg:py-20">
          <h1 className="display max-w-3xl text-bl-2xl sm:text-[3.25rem] sm:leading-[1.02]">
            Blood tests explained
          </h1>
          <p className="mt-6 max-w-prose text-bl-lg text-bl-text">
            What each test measures, how to read your result against your lab&apos;s range, and what to ask your doctor.
          </p>
          <div className="mt-14 grid gap-12 md:grid-cols-2">
            {groups.map((g) => (
              <section key={g} aria-labelledby={`g-${g}`}>
                <h2 id={`g-${g}`} className="text-bl-lg font-semibold text-bl-ink">
                  {g}
                </h2>
                <ul className="mt-3 border-t border-bl-line">
                  {tests
                    .filter((t) => t.panel === g)
                    .map((t) => (
                      <li key={t.slug} className="border-b border-bl-line">
                        <Link href={`/tests/${t.slug}`} className="group block py-5">
                          <span className="text-bl-lg font-semibold text-bl-ink group-hover:underline">
                            {t.name}
                          </span>
                          <span className="mt-1 block text-bl-text">{t.summary.split(". ")[0]}.</span>
                        </Link>
                      </li>
                    ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
