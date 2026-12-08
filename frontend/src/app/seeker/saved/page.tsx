import { pageMetadata } from "@/lib/metadata";
import PageClient from "./page-client";

export const metadata = pageMetadata(
  "Saved vacancies",
  "Review the vacancies you saved on DX Connect.",
  true,
);

export default function SavedVacancies() {
  return <PageClient />;
}
