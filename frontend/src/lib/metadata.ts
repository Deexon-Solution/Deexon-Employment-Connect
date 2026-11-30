import type { Metadata } from "next";

export function pageMetadata(title: string, description: string, noIndex = false): Metadata {
  return {
    title,
    description,
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}
