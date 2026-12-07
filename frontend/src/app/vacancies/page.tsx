import { pageMetadata } from "@/lib/metadata";
import PageClient from "./page-client";

export const metadata = pageMetadata(
  "Vacancies across Nigeria",
  "Browse open vacancies across Nigeria, compare accommodation terms, and " +
    "connect with verified employers.",
);

export default function PublicVacancies() {
  return <PageClient />;
}
