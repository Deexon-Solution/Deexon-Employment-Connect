import { pageMetadata } from "@/lib/metadata";
import PageClient from "./page-client";

export const metadata = pageMetadata(
  "Jobs for you",
  "Find matched vacancies, browse all openings, and review saved jobs on DX Connect.",
  true,
);

export default function Jobs() {
  return <PageClient />;
}
