import { site } from "@/lib/site";

/**
 * Resolves the FastAPI backend base URL.
 * - Uses NEXT_PUBLIC_API_BASE or NEXT_PUBLIC_API_URL when configured.
 * - Uses http://localhost:8000 during local browser sessions when no env var overrides it.
 * - Falls back to site.apiBase in production deployments.
 */
export function getApiBaseUrl(): string | null {
  const configured = (
    process.env.NEXT_PUBLIC_API_BASE ||
    process.env.NEXT_PUBLIC_API_URL ||
    ""
  ).trim();

  if (configured) {
    return configured.replace(/\/+$/, "");
  }

  if (
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")
  ) {
    return "http://127.0.0.1:8000";
  }

  return site.apiBase || null;
}
