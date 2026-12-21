import { notFound } from "next/navigation";

import { pageMetadata } from "@/lib/metadata";
import PageClient from "./page-client";

export const metadata = pageMetadata(
  "Theme and UI",
  "Internal DX Connect design system reference.",
  true,
);

export default function ThemePage() {
  // The design reference is for the team only; the live site answers "not found".
  if (process.env.NODE_ENV === "production") {
    notFound();
  }
  return <PageClient />;
}
