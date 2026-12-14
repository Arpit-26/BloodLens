"use client";

import { useEffect, useState } from "react";

export type ApiState = "checking" | "waking" | "ready" | "offline";

/**
 * Wakes the API as soon as the page loads so cold starts finish
 * while the user selects a PDF, and shows an honest status on the hero.
 */
export function useWarmApi(apiBase: string | null, slowAfterMs = 2500): ApiState {
  const [state, setState] = useState<ApiState>(apiBase ? "checking" : "offline");

  useEffect(() => {
    if (!apiBase) {
      setState("offline");
      return;
    }

    let cancelled = false;
    let done = false;

    const slowTimer = window.setTimeout(() => {
      if (!done && !cancelled) setState("waking");
    }, slowAfterMs);

    const hardTimer = window.setTimeout(() => {
      if (!done && !cancelled) {
        done = true;
        setState("offline");
      }
    }, 75_000);

    (async () => {
      try {
        const res = await fetch(`${apiBase.replace(/\/+$/, "")}/api/health`, {
          cache: "no-store",
        });
        done = true;
        if (!cancelled) {
          setState(res.ok ? "ready" : "offline");
        }
      } catch {
        done = true;
        if (!cancelled) {
          setState("offline");
        }
      } finally {
        window.clearTimeout(slowTimer);
        window.clearTimeout(hardTimer);
      }
    })();

    return () => {
      cancelled = true;
      done = true;
      window.clearTimeout(slowTimer);
      window.clearTimeout(hardTimer);
    };
  }, [apiBase, slowAfterMs]);

  return state;
}
