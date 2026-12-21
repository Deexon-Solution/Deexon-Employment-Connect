import Image from "next/image";

import { cn } from "@/components/ui/cn";

import type { LandingImage } from "./landing-images";

/**
 * Renders a rounded landing photo that fills its box. Photos get a light warm grade so mixed
 * sources sit together in the cream palette.
 */
export function PhotoBlock({
  image,
  className,
  sizes = "(max-width: 639px) 100vw, 50vw",
  isPriority = false,
  imageClassName,
  reveal,
}: {
  image: LandingImage;
  className?: string;
  sizes?: string;
  isPriority?: boolean;
  imageClassName?: string;
  /** Scroll-reveal style for photos below the first screen. */
  reveal?: "zoom" | "fade";
}) {
  return (
    <div
      data-reveal={reveal}
      className={cn("relative overflow-hidden rounded-[28px] bg-surface-sunken", className)}
    >
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes={sizes}
        priority={isPriority}
        className={cn(
          "object-cover saturate-[.9] sepia-[.08] transition-transform duration-700",
          imageClassName,
        )}
      />
    </div>
  );
}
