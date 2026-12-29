// components/ui/EventThumbnail.tsx — Thumbnail event dengan fallback lokal yang rapi

"use client";

import React, { useState } from "react";
import { resolveUploadUrl } from "../../lib/axios";

export interface EventThumbnailProps {
  poster?: string | null;
  alt: string;
  icon?: string;
  className?: string;
  children?: React.ReactNode;
}

export default function EventThumbnail({
  poster,
  alt,
  icon = "bi-calendar-event",
  className = "h-40",
  children,
}: EventThumbnailProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const src = resolveUploadUrl(poster);
  const showImage = Boolean(src) && failedSrc !== src;

  return (
    <div className={`relative overflow-hidden bg-surface-muted ${className}`}>
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          onError={() => setFailedSrc(src)}
          className="w-full h-full object-cover"
        />
      ) : (
        <div
          className="cv-thumb-fallback w-full h-full flex items-center justify-center"
          role="img"
          aria-label={alt}
        >
          <div className="w-12 h-12 rounded-lg bg-surface/80 border border-brand/20 text-brand-deep flex items-center justify-center text-xl">
            <i className={`bi ${icon}`} aria-hidden="true" />
          </div>
        </div>
      )}
      {children}
    </div>
  );
}
