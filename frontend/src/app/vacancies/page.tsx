import { pageMetadata } from "@/lib/metadata";
import { SignedInRedirect } from "@/components/layout/signed-in-redirect";
import PageClient from "./page-client";

export const metadata = pageMetadata(
  "Vacancies across Nigeria",
  "Browse open vacancies across Nigeria, compare accommodation terms, and " +
    "connect with verified employers.",
);

export default function PublicVacancies() {
  return (
    <>
      <SignedInRedirect mode="seeker-jobs" />
      <PageClient />
    </>
  );
}
