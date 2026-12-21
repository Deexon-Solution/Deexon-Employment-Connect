import { twMerge } from "tailwind-merge";

/**
 * Joins class names, skipping empty ones, and lets a later Tailwind class win over an earlier
 * one of the same kind, so a page can override a shared component's style.
 *
 * @example cn("px-4 bg-ink", isActive && "bg-accent") // "px-4 bg-accent" when active
 */
export const cn = (...values: Array<string | false | null | undefined>) =>
  twMerge(values.filter(Boolean).join(" "));
