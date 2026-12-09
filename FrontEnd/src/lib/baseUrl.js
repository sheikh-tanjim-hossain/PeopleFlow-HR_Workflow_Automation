/**
 * Normalizes VITE_BASE_URL for both local development and HTTPS deployments (Vercel -> Render).
 * Automatically upgrades insecure http:// remote API URLs to https:// when the app is served over HTTPS,
 * preventing browser Mixed Content blocks.
 */
function resolveBaseUrl() {
  let url = String(import.meta.env.VITE_BASE_URL || "").trim();

  // Strip trailing slashes
  url = url.replace(/\/+$/, "");

  if (!url) {
    return "";
  }

  // Add protocol if omitted in env variable
  if (!/^https?:\/\//i.test(url)) {
    const isLocalHost = /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(url);
    url = `${isLocalHost ? "http" : "https"}://${url}`;
  }

  // Upgrade http:// -> https:// when page is loaded over HTTPS (unless pointing to localhost)
  const isHttpsPage =
    typeof window !== "undefined" && window.location?.protocol === "https:";

  if (isHttpsPage && /^http:\/\//i.test(url)) {
    const isLocalTarget = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(
      url,
    );
    if (!isLocalTarget) {
      url = url.replace(/^http:\/\//i, "https://");
    }
  }

  return url;
}

const BASE_URL = resolveBaseUrl();

export function getAssetUrl(relativePath) {
  if (!relativePath) return "";
  return `${BASE_URL}/${String(relativePath).replace(/^\/+/, "")}`;
}

export default BASE_URL;
