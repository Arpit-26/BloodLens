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

      {/* Layer 3: a white veil behind the text so it always reads cleanly. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 hidden bg-[linear-gradient(90deg,rgba(255,255,255,.96)_0%,rgba(255,255,255,.9)_42%,rgba(255,255,255,0)_60%)] lg:block"
      />

      <div className="mx-auto grid min-h-[min(calc(100svh-4rem),54rem)] max-w-bl content-center gap-x-6 gap-y-8 px-5 py-12 sm:px-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-y-10 lg:py-20">
        {/* Copy and controls */}
        <div className="relative max-w-[36rem] lg:self-end">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-6 -inset-y-8 -z-10 bg-[radial-gradient(closest-side,rgba(255,255,255,.95),rgba(255,255,255,.85)_65%,rgba(255,255,255,0))] lg:hidden"
          />
          <h1 id="hero-title" className="display text-bl-hero">
            Your blood test report, explained in plain English.
          </h1>
          <p className="mt-6 max-w-prose text-bl-lg text-bl-text">
            Upload the PDF from your lab. BloodLens reads every result, checks it against the range your lab
            printed, and tells you what each test measures. Free, with no sign-up.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              aria-describedby={statusId}
              className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-bl-ink px-6 text-[1.0625rem] font-semibold text-white shadow-[0_8px_24px_-10px_rgba(12,74,67,.7)] transition hover:bg-bl-deep active:scale-[.98]"
            >
              <FileUp aria-hidden="true" className="h-5 w-5" />
              Choose a PDF
            </button>
            <button
              type="button"
              onClick={startSample}
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-bl-line bg-white/80 px-5 font-semibold text-bl-ink backdrop-blur transition hover:border-bl-ink"
            >
              <FlaskConical aria-hidden="true" className="h-5 w-5" />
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

          <p className="mt-3 text-bl-sm text-bl-muted">
            Text-based PDF lab reports (Thyrocare, Dr Lal PathLabs, Metropolis, Sterling Accuris, Quest, Labcorp), up to {site.maxUploadMb} MB.
          </p>

          <p id={statusId} role="status" className="mt-2 flex items-start gap-2 text-bl-sm text-bl-muted">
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
            <p role="alert" className="mt-4 rounded-xl border border-bl-red/30 bg-bl-red-soft px-4 py-3 text-bl-sm text-bl-red">
              {error}
            </p>
          )}

          {devAllowed && onSimulateError && (
            <div className="mt-4">
              <button
                type="button"
                onClick={() => setShowDevTools((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-bl-muted hover:text-bl-ink"
              >
                <SlidersHorizontal aria-hidden="true" className="h-3.5 w-3.5" />
                {showDevTools ? "Hide developer tools" : "Developer tools (?dev=1)"}
              </button>
              {showDevTools && (
                <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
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

        {/* The lens: a clear window into the smear, and a drop target on desktop. */}
        <div className="flex flex-col items-center lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
          <div
            ref={lensRef}
            className="relative aspect-square w-[min(72vw,17rem)] rounded-full sm:w-[min(60vw,24rem)] lg:w-[min(36vw,30rem)]"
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
                return (
                  <line
                    key={i}
                    x1={100 + r1 * Math.cos(a)}
                    y1={100 + r1 * Math.sin(a)}
                    x2={100 + r2 * Math.cos(a)}
                    y2={100 + r2 * Math.sin(a)}
                    className={dragging ? "stroke-bl-violet" : "stroke-bl-ink/50"}
                    strokeWidth={long ? 1 : 0.6}
                  />
                );
              })}
            </svg>
          </div>
          <p className="mt-5 hidden rounded-full bg-white/90 px-4 py-1.5 text-bl-sm text-bl-text lg:block" aria-hidden="true">
            {dragging ? "Release to read your report" : "Or drop a PDF anywhere on this section"}
          </p>
        </div>

        <ul className="relative grid max-w-[36rem] gap-3 text-bl-sm text-bl-text sm:grid-cols-3 sm:gap-5 lg:col-start-1 lg:row-start-2 lg:self-start">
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
