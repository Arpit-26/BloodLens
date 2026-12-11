/**
 * Resolves the FastAPI backend base URL.
 * - Uses NEXT_PUBLIC_API_URL when configured (e.g., on Vercel once the backend is hosted).
 * - Uses http://localhost:8000 during local browser sessions.
 * - Returns null in frontend-only deployments without a backend URL so mock fallbacks run cleanly.
 */
export function getApiBaseUrl(): string | null {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  if (
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")
  ) {
    return "http://localhost:8000";
  }
  return null;
}
