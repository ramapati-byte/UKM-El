// components/ui/AntigravitySpark.tsx — Iconic Gemini 4-point sparkle mark for Google Antigravity

import React from "react";

interface AntigravitySparkProps {
  className?: string;
  size?: number;
  animated?: boolean;
}

export default function AntigravitySpark({
  className = "",
  size = 16,
  animated = false,
}: AntigravitySparkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${animated ? "animate-spark-pulse" : ""} ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ag-gemini-grad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="48%" stopColor="#4F46E5" />
          <stop offset="82%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#06B6D4" />
        </linearGradient>
      </defs>
      <path
        d="M12 1.75C12.35 7.25 16.75 11.65 22.25 12C16.75 12.35 12.35 16.75 12 22.25C11.65 16.75 7.25 12.35 1.75 12C7.25 11.65 11.65 7.25 12 1.75Z"
        fill="url(#ag-gemini-grad)"
      />
    </svg>
  );
}
