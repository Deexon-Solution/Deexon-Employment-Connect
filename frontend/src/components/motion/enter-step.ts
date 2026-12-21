import type { CSSProperties } from "react";

/**
 * Sets the order in which an `enter-*` animation plays, so pieces of a
 * section come in one after another.
 */
export function enterStep(step: number): CSSProperties {
  return { "--enter-step": step } as CSSProperties;
}
