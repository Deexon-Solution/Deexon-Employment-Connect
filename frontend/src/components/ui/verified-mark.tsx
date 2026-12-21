"use client";

import { Check } from "lucide-react";

/** Use beside an employer name when their verification is confirmed. */
export function VerifiedMark({ size = 18 }: { size?: number }) {
  return (
    <span
      role="img"
      aria-label="Verified employer"
      className="inline-grid shrink-0 place-items-center rounded-full bg-accent text-white"
      style={{ width: size, height: size }}
    >
      <Check size={Math.round(size * 0.62)} strokeWidth={3} aria-hidden="true" />
    </span>
  );
}
