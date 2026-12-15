"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { FileUp, FlaskConical, Lock, ShieldCheck, SlidersHorizontal, Stethoscope } from "lucide-react";
import { site } from "@/lib/site";
import { getApiBaseUrl } from "@/lib/api/config";
import { useWarmApi, type ApiState } from "@/lib/useWarmApi";

const CellField = dynamic(() => import("./CellField"), { ssr: false });

type Props = {
  onFile?: (file: File) => void;
  onSample?: () => void;
  onSimulateError?: (errorType: string) => void;
};

const MAX_BYTES = site.maxUploadMb * 1024 * 1024;

function validate(file: File): string | null {
  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) {
    const ext = file.name.split(".").pop()?.toUpperCase() ?? "this type of";
    return `That file is a ${ext} file. BloodLens reads PDF reports: download the PDF from your lab's website or app and try again.`;
  }
  if (file.size > MAX_BYTES) {
    return `That PDF is ${(file.size / 1024 / 1024).toFixed(0)} MB. The limit is ${site.maxUploadMb} MB.`;
  }
  return null;
}

function hasHardwareWebGL() {
  if (new URLSearchParams(window.location.search).has("force3d")) return true;
  try {
    const c = document.createElement("canvas");
    const opts = { failIfMajorPerformanceCaveat: true };
    return !!(c.getContext("webgl2", opts) || c.getContext("webgl", opts));
  } catch {
    return false;
  }
}

const apiCopy: Record<ApiState, string> = {
  checking: "Connecting to the analysis server",
  ready: "Analysis server ready",
  waking: "Waking the analysis server. The first report of the day can take about 30 seconds.",
  offline: "The analysis server is not responding. You can still choose a file; we will retry.",
};

export function Hero({ onFile, onSample, onSimulateError }: Props) {
  const heroRef = useRef<HTMLElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [focus, setFocus] = useState({ x: 0.72, y: 0.5 });
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [show3d, setShow3d] = useState(false);
  const [showDevTools, setShowDevTools] = useState(false);
  const [devAllowed, setDevAllowed] = useState(process.env.NODE_ENV !== "production");

  const apiBase = getApiBaseUrl();
  const api = useWarmApi(apiBase);
  const statusId = useId();

  useEffect(() => {
    if (
      process.env.NODE_ENV !== "production" ||
      new URLSearchParams(window.location.search).get("dev") === "1"
    ) {
      setDevAllowed(true);
    }
  }, []);

  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) return;
    if (!hasHardwareWebGL()) return;
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setShow3d(true), { timeout: 2500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = window.setTimeout(() => setShow3d(true), 1200);
    return () => window.clearTimeout(t);
  }, []);

  useLayoutEffect(() => {
    const hero = heroRef.current;
    const lens = lensRef.current;
    if (!hero || !lens) return;
    const measure = () => {
      const h = hero.getBoundingClientRect();
      const l = lens.getBoundingClientRect();
      if (!h.width || !h.height) return;
      const cx = l.left - h.left + l.width / 2;
      const cy = l.top - h.top + l.height / 2;
      hero.style.setProperty("--lx", `${cx}px`);
      hero.style.setProperty("--ly", `${cy}px`);
      hero.style.setProperty("--lr", `${l.width / 2}px`);
      setFocus({ x: cx / h.width, y: cy / h.height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(hero);
    ro.observe(lens);
    return () => ro.disconnect();
  }, []);

  const accept = useCallback(
    (file: File | undefined | null) => {
      if (!file) return;
      const problem = validate(file);
      setError(problem);
      if (problem) return;
      window.dispatchEvent(new CustomEvent("bloodlens:energy", { detail: 1 }));
      if (onFile) onFile(file);
      else window.dispatchEvent(new CustomEvent("bloodlens:file", { detail: file }));
    },
    [onFile],
  );

  const startSample = () => {
    setError(null);
    window.dispatchEvent(new CustomEvent("bloodlens:energy", { detail: 1 }));
    if (onSample) onSample();
    else window.dispatchEvent(new CustomEvent("bloodlens:sample"));
  };

  return (
    <section
      ref={heroRef}
      id="analyze"
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden bg-bl-paper font-bl"
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes("Files")) return;
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        accept(e.dataTransfer.files?.[0]);
      }}
    >
      {/* Layer 0: cheap CSS stand-in for the blurred smear, visible before (or without) WebGL. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20"
        style={{
          background:
            "radial-gradient(64px 64px at 50% 18%, #f3c8cb 0, transparent 72%)," +
            "radial-gradient(54px 54px at 36% 24%, #e5def6 0, transparent 70%)," +
            "radial-gradient(60px 60px at 78% 22%, #f2c5c8 0, transparent 70%)," +
            "radial-gradient(80px 80px at 88% 70%, #f4cfd1 0, transparent 70%)," +
            "radial-gradient(70px 70px at 60% 82%, #f1c2c5 0, transparent 70%)," +
            "radial-gradient(50px 50px at 66% 40%, #e3dcf5 0, transparent 70%)," +
            "radial-gradient(90px 90px at 30% 85%, #f6d8da 0, transparent 70%)," +
            "linear-gradient(180deg, #fff 0%, #fbf7f7 100%)",
        }}
      />

      {/* Layer 1: the 3D cell field. */}
      {show3d && <CellField focus={focus} className="absolute inset-0 -z-10 h-full w-full" />}

      {/* Layer 2: everything outside the lens is out of focus. */}
      <div aria-hidden="true" className="lens-blur pointer-events-none absolute inset-0 -z-10" />

      {/* Layer 3: contrast veils behind copy (vertical gradient on mobile, left-side fade on md+). */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(255,255,255,0)_0%,rgba(255,255,255,.28)_24%,rgba(255,255,255,.9)_44%,rgba(255,255,255,.97)_66%)] md:hidden"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 hidden bg-[linear-gradient(90deg,rgba(255,255,255,.97)_0%,rgba(255,255,255,.92)_46%,rgba(255,255,255,0)_64%)] md:block lg:bg-[linear-gradient(90deg,rgba(255,255,255,.96)_0%,rgba(255,255,255,.9)_42%,rgba(255,255,255,0)_60%)]"
      />

      <div className="mx-auto grid max-w-bl content-center gap-x-5 gap-y-5 px-4 pb-8 pt-5 sm:px-6 sm:pb-10 sm:pt-7 md:min-h-[min(calc(100svh-4rem),46rem)] md:grid-cols-[minmax(0,1.18fr)_minmax(0,0.82fr)] md:gap-x-6 md:gap-y-7 md:px-7 md:py-12 lg:min-h-[min(calc(100svh-4rem),54rem)] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-y-10 lg:px-8 lg:py-20">
        {/* Copy and controls */}
        <div className="relative mx-auto w-full max-w-[34rem] text-center md:col-start-1 md:row-start-1 md:mx-0 md:max-w-[36rem] md:self-end md:text-left">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-3 -inset-y-4 -z-10 bg-[radial-gradient(closest-side,rgba(255,255,255,.92),rgba(255,255,255,.78)_65%,rgba(255,255,255,0))] md:hidden"
          />
          <h1 id="hero-title" className="display text-[2rem] leading-[1.05] sm:text-[2.45rem] md:text-[2.45rem] md:leading-[1.01] lg:text-bl-hero lg:leading-[0.98]">
            Your blood test report, explained in plain English.
          </h1>
          <p className="mx-auto mt-3 max-w-prose text-[0.975rem] leading-[1.55] text-bl-text sm:mt-4 sm:text-[1.05rem] md:mx-0 md:text-[1.03125rem] md:leading-[1.5] lg:mt-6 lg:text-bl-lg lg:leading-[1.5]">
            Upload the PDF from your lab. BloodLens reads every result, checks it against the range your lab
            printed, and tells you what each test measures. Free, with no sign-up.
          </p>

          <div className="mt-5 flex flex-col items-stretch justify-center gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3 md:mt-6 md:justify-start lg:mt-8">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              aria-describedby={statusId}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full bg-bl-ink px-6 text-[1.025rem] font-semibold text-white shadow-[0_8px_24px_-10px_rgba(12,74,67,.7)] transition hover:bg-bl-deep active:scale-[.98] sm:w-auto md:min-h-11 md:px-5 md:text-[0.95rem] lg:min-h-12 lg:px-6 lg:text-[1.0625rem]"
            >
              <FileUp aria-hidden="true" className="h-5 w-5 md:h-4 md:w-4 lg:h-5 lg:w-5" />
              Choose a PDF
            </button>
            <button
              type="button"
              onClick={startSample}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-bl-line bg-white/85 px-5 text-[0.975rem] font-semibold text-bl-ink backdrop-blur transition hover:border-bl-ink sm:min-h-12 sm:w-auto sm:text-base md:min-h-11 md:px-4 md:text-[0.9375rem] lg:min-h-12 lg:px-5 lg:text-base"
            >
              <FlaskConical aria-hidden="true" className="h-5 w-5 md:h-4 md:w-4 lg:h-5 lg:w-5" />
              Try a sample report
            </button>
            <input
              ref={inputRef}
              type="file"
              accept="application/pdf,.pdf"
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
              onChange={(e) => {
                accept(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </div>

          <p className="mt-3 text-xs leading-relaxed text-bl-muted md:text-[0.8125rem] lg:text-bl-sm">
            Text-based PDF lab reports (Thyrocare, Dr Lal PathLabs, Metropolis, Sterling Accuris, Quest, Labcorp), up to {site.maxUploadMb} MB.
          </p>

          <p id={statusId} role="status" className="mt-2 flex items-start justify-center gap-2 text-xs text-bl-muted md:justify-start lg:text-bl-sm">
            <span
              aria-hidden="true"
              className={`mt-1.5 inline-block h-2 w-2 flex-none rounded-full ${
                api === "ready"
                  ? "bg-bl-ok"
                  : api === "offline"
                    ? "bg-bl-red"
                    : "animate-pulse bg-bl-amber"
              }`}
            />
            {apiCopy[api]}
          </p>

          {error && (
            <p role="alert" className="mt-4 rounded-xl border border-bl-red/30 bg-bl-red-soft px-4 py-3 text-left text-xs text-bl-red lg:text-bl-sm">
              {error}
            </p>
          )}

          {devAllowed && onSimulateError && (
            <div className="mt-4 flex flex-col items-center md:items-start">
              <button
                type="button"
                onClick={() => setShowDevTools((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-bl-muted hover:text-bl-ink"
              >
                <SlidersHorizontal aria-hidden="true" className="h-3.5 w-3.5" />
                {showDevTools ? "Hide developer tools" : "Developer tools (?dev=1)"}
              </button>
              {showDevTools && (
                <div className="mt-2 flex flex-wrap justify-center gap-1.5 text-xs md:justify-start">
                  <button
                    type="button"
                    onClick={() => onSimulateError("type")}
                    className="rounded-lg border border-bl-line bg-white/90 px-2.5 py-1 text-bl-text hover:border-bl-ink"
                  >
                    Invalid file
                  </button>
                  <button
                    type="button"
                    onClick={() => onSimulateError("size")}
                    className="rounded-lg border border-bl-line bg-white/90 px-2.5 py-1 text-bl-text hover:border-bl-ink"
                  >
                    Oversized file
                  </button>
                  <button
                    type="button"
                    onClick={() => onSimulateError("unreadable")}
                    className="rounded-lg border border-bl-line bg-white/90 px-2.5 py-1 text-bl-text hover:border-bl-ink"
                  >
                    Unreadable scan
                  </button>
                  <button
                    type="button"
                    onClick={() => onSimulateError("extraction")}
                    className="rounded-lg border border-bl-line bg-white/90 px-2.5 py-1 text-bl-text hover:border-bl-ink"
                  >
                    Extraction error
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* The lens: a compact top viewport on mobile, and a clear right-side drop window on md+. */}
        <div className="order-first flex flex-col items-center md:order-none md:col-start-2 md:row-span-2 md:row-start-1 md:self-center">
          <div
            ref={lensRef}
            className="relative aspect-square w-[min(42vw,10.5rem)] rounded-full sm:w-[min(34vw,13.5rem)] md:w-[min(35vw,19.5rem)] lg:w-[min(36vw,27rem)] xl:w-[min(34vw,30rem)]"
          >
            <svg
              viewBox="0 0 200 200"
              aria-hidden="true"
              data-dragging={dragging || undefined}
              className="lens-ring absolute inset-0 h-full w-full overflow-visible"
            >
              <circle
                cx="100"
                cy="100"
                r="99"
                fill="none"
                className={`transition-all duration-300 ${dragging ? "stroke-bl-violet" : "stroke-bl-ink/70"}`}
                strokeWidth={dragging ? 2.2 : 1.2}
              />
              {Array.from({ length: 60 }, (_, i) => {
                const a = (i * 6 * Math.PI) / 180;
                const long = i % 5 === 0;
                const r1 = 99;
                const r2 = long ? 93 : 96;
                const round = (n: number) => Number(n.toFixed(3));
                return (
                  <line
                    key={i}
                    x1={round(100 + r1 * Math.cos(a))}
                    y1={round(100 + r1 * Math.sin(a))}
                    x2={round(100 + r2 * Math.cos(a))}
                    y2={round(100 + r2 * Math.sin(a))}
                    className={dragging ? "stroke-bl-violet" : "stroke-bl-ink/50"}
                    strokeWidth={long ? 1 : 0.6}
                  />
                );
              })}
            </svg>
          </div>
          <p className="mt-3.5 hidden rounded-full bg-white/90 px-3.5 py-1 text-xs text-bl-text md:block lg:mt-5 lg:px-4 lg:py-1.5 lg:text-bl-sm" aria-hidden="true">
            {dragging ? "Release to read your report" : "Or drop a PDF anywhere on this section"}
          </p>
        </div>

        <ul className="relative mx-auto grid w-full max-w-[34rem] gap-2.5 rounded-2xl border border-bl-line/70 bg-white/80 p-3.5 text-left text-xs text-bl-text backdrop-blur-sm sm:grid-cols-3 sm:gap-4 sm:p-4 md:col-start-1 md:row-start-2 md:mx-0 md:max-w-[36rem] md:self-start md:gap-3 md:rounded-none md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none lg:gap-5 lg:text-bl-sm">
          <li className="flex gap-2">
            <ShieldCheck aria-hidden="true" className="mt-0.5 h-4 w-4 flex-none text-bl-ink" />
            Checked against your lab&apos;s own ranges
          </li>
          <li className="flex gap-2">
            <Lock aria-hidden="true" className="mt-0.5 h-4 w-4 flex-none text-bl-ink" />
            No account, not used to train AI
          </li>
          <li className="flex gap-2">
            <Stethoscope aria-hidden="true" className="mt-0.5 h-4 w-4 flex-none text-bl-ink" />
            Explains results; your doctor diagnoses
          </li>
        </ul>
      </div>
    </section>
  );
}
