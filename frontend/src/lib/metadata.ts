import type { Metadata } from "next";

import { siteName } from "@/lib/site";

export function pageMetadata(title: string, description: string, noIndex = false): Metadata {
  return {
    title,
    description,
    applicationName: siteName,
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}
