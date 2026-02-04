import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";

import { buildCanonical, SITE_NAME, toAbsoluteUrl, truncate } from "@/lib/seo";

type SeoProps = {
  title: string;
  description?: string;
  image?: string | null;
  /** Optional JSON-LD object to embed. */
  jsonLd?: Record<string, unknown> | null;
};

export function Seo({ title, description, image, jsonLd }: SeoProps) {
  const location = useLocation();
  const canonical = buildCanonical(location.pathname, location.search);

  const fullTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
  const desc = truncate(description ?? `Browse, read online, and download free eBooks on ${SITE_NAME}.`);
  const ogImage = image ? toAbsoluteUrl(image) : undefined;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <link rel="canonical" href={canonical} />

      <meta name="description" content={desc} />

      {/* Open Graph */}
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={canonical} />
      {ogImage ? <meta property="og:image" content={ogImage} /> : null}

      {/* Twitter */}
      <meta name="twitter:card" content={ogImage ? "summary_large_image" : "summary"} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={desc} />
      {ogImage ? <meta name="twitter:image" content={ogImage} /> : null}

      {jsonLd ? (
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      ) : null}
    </Helmet>
  );
}
