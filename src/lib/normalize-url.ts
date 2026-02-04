export function normalizeImageUrl(raw: string): string {
  let v = (raw ?? "").trim();
  if (!v) return "";

  // If user pasted without protocol, assume https.
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(v)) {
    v = `https://${v.replace(/^\/\//, "")}`;
  }

  let url: URL;
  try {
    url = new URL(v);
  } catch {
    return v; // keep original-ish; validator will show error
  }

  // Normalize Google Drive links.
  // NOTE: `uc?export=view` often returns an HTML page or blocks hotlinking.
  // The `thumbnail` endpoint is more reliable for embedding.
  // Examples:
  // - https://drive.google.com/file/d/<id>/view?...
  // - https://drive.google.com/open?id=<id>
  // - https://drive.google.com/uc?id=<id>&export=download
  // - https://drive.google.com/uc?export=view&id=<id>
  if (url.hostname === "drive.google.com") {
    let id: string | null = null;

    const parts = url.pathname.split("/").filter(Boolean);
    // /file/d/<id>/...
    if (parts[0] === "file" && parts[1] === "d" && parts[2]) id = parts[2];
    // /open?id=<id>
    if (!id) id = url.searchParams.get("id");
    // /uc?id=<id>
    if (!id && parts[0] === "uc") id = url.searchParams.get("id");

    if (id) {
      // Use a large thumbnail size suitable for cards.
      return `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w1200`;
    }
  }

  return url.toString();
}

/**
 * Normalize source URLs (for PDFs/EPUBs) to ensure they work for embedding and downloading.
 * Converts Google Drive sharing links to direct preview/download links.
 */
export function normalizeSourceUrl(raw: string, forDownload = false): string {
  let v = (raw ?? "").trim();
  if (!v) return "";

  // If user pasted without protocol, assume https.
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(v)) {
    v = `https://${v.replace(/^\/\//, "")}`;
  }

  let url: URL;
  try {
    url = new URL(v);
  } catch {
    return v; // keep original if invalid
  }

  // Normalize Google Drive links for PDF/EPUB viewing and downloading
  if (url.hostname === "drive.google.com") {
    let id: string | null = null;

    const parts = url.pathname.split("/").filter(Boolean);
    // /file/d/<id>/...
    if (parts[0] === "file" && parts[1] === "d" && parts[2]) id = parts[2];
    // /open?id=<id>
    if (!id) id = url.searchParams.get("id");
    // /uc?id=<id>
    if (!id && parts[0] === "uc") id = url.searchParams.get("id");

    if (id) {
      if (forDownload) {
        // Direct download link
        return `https://drive.google.com/uc?export=download&id=${encodeURIComponent(id)}&confirm=t`;
      } else {
        // Use viewer with embedded parameter for better iframe compatibility
        return `https://drive.google.com/file/d/${encodeURIComponent(id)}/preview?usp=drivesdk`;
      }
    }
  }

  return url.toString();
}
