import * as React from "react";
import { cn } from "@/lib/utils";

type ThumbnailProps = {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackSrc?: string;
};

export function Thumbnail({ src, alt, className, fallbackSrc = "/placeholder.svg" }: ThumbnailProps) {
  const [failed, setFailed] = React.useState(false);

  const finalSrc = !src || failed ? fallbackSrc : src;

  return (
    <img
      src={finalSrc}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={cn("block", className)}
    />
  );
}
