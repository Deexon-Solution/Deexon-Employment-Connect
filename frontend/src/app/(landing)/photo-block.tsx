import Image from "next/image";

import { cn } from "@/components/ui/cn";

import type { LandingImage } from "./landing-images";

export function PhotoBlock({
  image,
  tone,
  className,
}: {
  image: LandingImage;
  tone: string;
  className?: string;
}) {
  return (
    <div
      role="img"
      aria-label={image.alt}
      className={cn("relative overflow-hidden", tone, className)}
    >
      {image.src && (
        <Image
          src={image.src}
          alt=""
          fill
          sizes="(max-width: 639px) 100vw, 50vw"
          className="object-cover grayscale"
        />
      )}
    </div>
  );
}
