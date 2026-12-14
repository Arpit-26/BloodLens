import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FileUp } from "lucide-react";
import { getTest, tests } from "@/lib/tests";
import { breadcrumbLd, pageMetadata, testPageLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const dynamicParams = false;

export function generateStaticParams() {
  return tests.map((t) => ({ slug: t.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const t = getTest(params.slug);
  if (!t) return {};
  const short = t.name.split(" (")[0];
  return pageMetadata({
    title: `${short} test: what your result means`,
    description:
      t.summary.length > 158 ? `${t.summary.slice(0, 155).replace(/\s+\S*$/, "")}…` : t.summary,
    path: `/tests/${t.slug}`,
    noindex: !t.reviewedBy,
  });
}

export default function TestPage({ params }: { params: { slug: string } }) {
  const t = getTest(params.slug);
  if (!t) notFound();
  const short = t.name.split(" (")[0];

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1">
        <article className="bg-white">
          <JsonLd
            data={[
              testPageLd(t),
              breadcrumbLd([
                { name: "Home", path: "/" },
                { name: "Tests explained", path: "/tests" },
                { name: short, path: `/tests/${t.slug}` },
              ]),
            ]}
          />
          <div className="mx-auto max-w-3xl px-5 py-14 sm:px-8 lg:py-20">
            <nav aria-label="Breadcrumb" className="text-bl-sm text-bl-muted">
              <ol className="flex flex-wrap gap-2">
                <li>
                  <Link href="/" className="hover:text-bl-ink hover:underline">
                    Home
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li>
                  <Link href="/tests" className="hover:text-bl-ink hover:underline">
                    Tests explained
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page">{short}</li>
              </ol>
            </nav>

            <h1 className="display mt-6 text-bl-2xl sm:text-[3.25rem] sm:leading-[1.02]">
              {t.name}: what your result means
            </h1>
            <p className="mt-6 text-bl-lg text-bl-text">{t.summary}</p>
            <p className="mt-4 text-bl-sm text-bl-muted">
              Also called {t.otherNames.join(", ")}. Usually part of the {t.panel.toLowerCase()} section of a report.
            </p>

            <Section title={`What the ${short} test measures`}>
              <p>{t.whatItMeasures}</p>
            </Section>

            <Section title="How to read your result">
              <p>{t.readingIt}</p>
              {t.cutoffs && (
                <div className="mt-6 overflow-x-auto">
                  <table className="w-full min-w-[28rem] border-collapse text-left">
                    <caption className="pb-3 text-left text-bl-sm text-bl-muted">
                      {t.cutoffs.caption}
                    </caption>
                    <thead>
                      <tr className="border-b border-bl-ink/30">
                        <th scope="col" className="py-2 pr-6 text-bl-sm font-semibold text-bl-ink">
                          Result
                        </th>
                        <th scope="col" className="py-2 text-bl-sm font-semibold text-bl-ink">
                          What it generally means
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {t.cutoffs.rows.map((r) => (
                        <tr key={r.range} className="border-b border-bl-line">
                          <td className="tabular py-3 pr-6 font-semibold text-bl-ink">{r.range}</td>
                          <td className="py-3">{r.meaning}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <p className="mt-4 text-bl-sm text-bl-muted">
                Always compare your value with the range printed on your own report. Labs use different methods and set
                their own limits.
              </p>
            </Section>

            <div className="mt-12 grid gap-10 sm:grid-cols-2">
              <ListBlock title="A high result can be linked to" items={t.highMayMean} />
              <ListBlock title="A low result can be linked to" items={t.lowMayMean} />
            </div>

            <Section title="What can affect the result">
              <ul className="list-disc space-y-2 pl-5">
                {t.affects.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </Section>

            <Section title="Questions to ask your doctor">
              <ul className="list-disc space-y-2 pl-5">
                {t.askYourDoctor.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </Section>

            <div className="mt-14 rounded-3xl bg-bl-deep p-8 text-white sm:p-10">
              <h2 className="display text-bl-xl !text-white">See your own {short} result explained</h2>
              <p className="mt-3 max-w-prose text-white/85">
                Upload your report and BloodLens places your {short} value on your lab&apos;s own range, along with every
                other result. Free, no sign-up.
              </p>
              <Link
                href="/#analyze"
                className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 font-semibold text-bl-ink hover:bg-bl-mist"
              >
                <FileUp aria-hidden="true" className="h-5 w-5" />
                Analyze my report
              </Link>
            </div>

            <Section title="Sources">
              <ul className="space-y-2">
                {t.sources.map((s) => (
                  <li key={s.url}>
                    <a
                      href={s.url}
                      className="text-bl-ink underline decoration-bl-ink/30 underline-offset-4 hover:decoration-bl-ink"
                      rel="noopener"
                    >
                      {s.title}
                    </a>{" "}
                    <span className="text-bl-muted">({s.org})</span>
                  </li>
                ))}
              </ul>
              {t.reviewedBy && t.lastReviewed && (
                <p className="mt-6 text-bl-sm text-bl-muted">
                  Medically reviewed by {t.reviewedBy} on{" "}
                  <time dateTime={t.lastReviewed}>
                    {new Date(t.lastReviewed).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </time>
                  .
                </p>
              )}
              <p className="mt-4 text-bl-sm text-bl-muted">
                This page is for education and is not medical advice. Talk to a qualified doctor about your results.
              </p>
            </Section>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="text-bl-xl font-semibold text-bl-ink">{title}</h2>
      <div className="mt-4 text-bl-base text-bl-text">{children}</div>
    </section>
  );
}

function ListBlock({ title, items }: { title: string; items: string[] }) {
  return (
    <section>
      <h2 className="text-bl-lg font-semibold text-bl-ink">{title}</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-bl-text">
        {items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </section>
  );
}
