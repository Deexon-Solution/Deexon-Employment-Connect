import Image from "next/image";

import { cn } from "./cn";

/** Renders a rounded cover photo banner for a business page, with a soft dark fade at the foot. */
export function CoverPhoto({
  src,
  alt,
  className,
}: {
  /** The photo to show. */
  src: string;
  /** What the photo shows, for screen readers. */
  alt: string;
  /** Extra classes, usually the banner height. */
  className?: string;
}) {
  return (
    <div className={cn("relative overflow-hidden rounded-[28px] bg-surface-sunken", className)}>
      <Image src={src} alt={alt} fill sizes="100vw" className="object-cover" />
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent"
      />
    </div>
  );
}
