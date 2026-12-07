"use client";

import Image from "next/image";

import { cn } from "./cn";

/** Use to identify a person or employer beside their name or contribution. */
export function Avatar({
  initials,
  src,
  alt,
  size = 48,
}: {
  initials: string;
  src?: string;
  alt?: string;
  size?: 32 | 48 | 72 | 96;
}) {
  const textSize =
    size === 32
      ? "font-body text-[11px] font-bold"
      : size === 48
        ? "font-display text-2xl"
        : size === 72
          ? "font-display text-3xl"
          : "font-display text-4xl";

  return (
    <span
      className={cn(
        "inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-ink text-accent",
        textSize,
      )}
      style={{ width: size, height: size }}
    >
      {src ? (
        <Image
          src={src}
          alt={alt ?? initials}
          width={size}
          height={size}
          sizes={`${size}px`}
          className="h-full w-full rounded-full object-cover"
        />
      ) : (
        <span role="img" aria-label={alt ?? initials}>
          {initials}
        </span>
      )}
    </span>
  );
}
