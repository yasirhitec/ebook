export type BookLink = {
  label: string;
  url: string;
};

function isValidUrl(u: string) {
  try {
    // allow relative paths for internal links
    if (u.startsWith("/")) return true;
    const parsed = new URL(u);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Admin-friendly format:
 * One link per line:
 * - Label | https://example.com
 * - https://example.com (label auto)
 * - /book/123 (internal)
 */
export function parseLinksFromText(text: string): BookLink[] {
  const lines = (text ?? "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const out: BookLink[] = [];

  for (const line of lines) {
    const parts = line.split("|").map((p) => p.trim()).filter(Boolean);
    const url = parts.length >= 2 ? parts[1] : parts[0];
    const label = parts.length >= 2 ? parts[0] : parts[0];

    if (!url || !isValidUrl(url)) continue;

    let finalLabel = label;
    if (!finalLabel || finalLabel === url) {
      if (url.startsWith("/")) {
        finalLabel = "Internal link";
      } else {
        try {
          finalLabel = new URL(url).hostname.replace(/^www\./, "");
        } catch {
          finalLabel = "Link";
        }
      }
    }
    out.push({ label: finalLabel, url });
  }

  // de-dupe by url
  const seen = new Set<string>();
  return out.filter((l) => {
    const key = l.url;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function linksToText(links: unknown): string {
  if (!Array.isArray(links)) return "";
  const safe = links
    .map((l) => {
      const label = (l as any)?.label;
      const url = (l as any)?.url;
      if (typeof url !== "string" || !isValidUrl(url)) return null;
      const lbl = typeof label === "string" && label.trim() ? label.trim() : url;
      return `${lbl} | ${url}`;
    })
    .filter(Boolean) as string[];
  return safe.join("\n");
}
