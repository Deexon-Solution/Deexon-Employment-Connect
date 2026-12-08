import type { CSSProperties } from "react";

import { landingImages } from "./landing-images";

const numberTexture = "linear-gradient(135deg, #3A3A3E, #8E8E93 45%, #2A2A2D)";

export function SectionNumber({ value, className }: { value: string; className?: string }) {
  const image = landingImages.numbers.src;
  const style: CSSProperties = {
    backgroundImage: image ? `url("${image}")` : numberTexture,
    backgroundPosition: value === "02" ? "20% 60%" : value === "03" ? "80% 30%" : "center",
    backgroundSize: "cover",
    backgroundClip: "text",
    WebkitBackgroundClip: "text",
    color: "transparent",
    WebkitTextFillColor: "transparent",
  };

  return (
    <span
      aria-hidden="true"
      className={`font-display leading-[.82] ${className ?? ""}`}
      style={style}
    >
      {value}
    </span>
  );
}
