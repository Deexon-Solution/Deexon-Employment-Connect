import { pageMetadata } from "@/lib/metadata";
import PageClient from "./page-client";

export const metadata = pageMetadata(
  "Theme and UI",
  "Internal Deexon design system reference.",
  true,
);

export default function ThemePage() {
  return <PageClient />;
}
