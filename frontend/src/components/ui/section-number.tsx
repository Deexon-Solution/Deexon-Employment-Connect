import type { CSSProperties } from "react";

/** Use for a large decorative section number filled with the kit's grey texture. */
export function SectionNumber({ value, className }: { value: string; className?: string }) {
  const numberTexture = "linear-gradient(135deg, #3A3A3E, #8E8E93 45%, #2A2A2D)";
  const style: CSSProperties = {
    backgroundImage: numberTexture,
    backgroundPosition: "center",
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
