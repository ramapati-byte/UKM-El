// components/ui/LoadingSkeleton.tsx — Modern Skeleton Loader

import React from "react";

export interface LoadingSkeletonProps {
  variant?: "table" | "card" | "text" | "calendar";
  rows?: number;
  count?: number;
  className?: string;
}

export default function LoadingSkeleton({
  variant = "table",
  rows = 4,
  count = 3,
  className = "",
}: LoadingSkeletonProps) {
  if (variant === "text") {
    return (
      <div className={`space-y-2.5 animate-pulse ${className}`}>
        <div className="h-4 bg-surface-muted rounded w-3/4" />
        <div className="h-4 bg-surface-muted rounded w-1/2" />
        <div className="h-4 bg-surface-muted rounded w-5/6" />
      </div>
    );
  }

  if (variant === "card") {
    return (
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 animate-pulse ${className}`}
      >
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            className="bg-surface border border-line rounded-xl p-6 space-y-3.5"
          >
            <div className="h-36 bg-surface-muted rounded-lg w-full" />
            <div className="h-4 bg-surface-muted rounded w-3/4" />
            <div className="h-3 bg-surface-muted rounded w-1/2" />
            <div className="h-3 bg-surface-muted rounded w-full" />
          </div>
        ))}
      </div>
    );
  }

  if (variant === "calendar") {
    return (
      <div
        className={`bg-surface border border-line rounded-xl p-6 space-y-4 animate-pulse ${className}`}
      >
        <div className="h-8 bg-surface-muted rounded-lg w-1/4 mb-4" />
        <div className="grid grid-cols-7 gap-2.5">
          {Array.from({ length: 35 }).map((_, i) => (
            <div
              key={i}
              className="h-24 bg-surface-muted rounded-lg"
            />
          ))}
        </div>
      </div>
    );
  }

  // Default: table
  return (
    <div
      className={`bg-surface border border-line rounded-xl overflow-hidden animate-pulse ${className}`}
    >
      <div className="h-12 bg-surface-muted border-b border-line" />
      <div className="p-5 space-y-3.5">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-4">
            <div className="w-10 h-10 bg-surface-muted rounded-lg shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-3.5 bg-surface-muted rounded w-2/5" />
              <div className="h-2.5 bg-surface-muted rounded w-1/4" />
            </div>
            <div className="w-20 h-7 bg-surface-muted rounded-full shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}
