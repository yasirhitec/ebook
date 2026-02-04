export const SITE_NAME = "eBook Library";
// Site-wide fallback OG image (served from /public)
export const DEFAULT_OG_IMAGE = "/og-default.png";

export function toAbsoluteUrl(path: string) {
  const origin = window.location.origin;
  if (!path) return origin;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${origin}${path.startsWith("/") ? "" : "/"}${path}`;
}

export function buildCanonical(pathname: string, search?: string) {
  // Keep query params because this app uses querystring for category/subcategory.
  const base = `${window.location.origin}${pathname}`;
  return `${base}${search ?? ""}`;
}

export function truncate(text: string, max = 155) {
  const t = (text ?? "").trim().replace(/\s+/g, " ");
  if (t.length <= max) return t;
  return `${t.slice(0, max - 1).trimEnd()}…`;
}
