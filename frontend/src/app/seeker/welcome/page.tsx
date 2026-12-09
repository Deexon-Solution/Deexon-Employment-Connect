import { pageMetadata } from "@/lib/metadata";
import PageClient from "./page-client";

export const metadata = pageMetadata(
  "Set up your profile",
  "Set up your job seeker profile on DX Connect in a few guided steps.",
  true,
);

export default function Welcome() {
  return <PageClient />;
}
