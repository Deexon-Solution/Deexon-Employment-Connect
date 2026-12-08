import { pageMetadata } from "@/lib/metadata";
import PageClient from "./page-client";

export const metadata = pageMetadata(
  "Vacancy details",
  "View vacancy details, accommodation terms, and apply on DX Connect.",
  true,
);

export default function SeekerVacancyDetail() {
  return <PageClient />;
}
