import { pageMetadata } from "@/lib/metadata";
import PageClient from "./page-client";

export const metadata = pageMetadata(
  "Verify email",
  "Verify your email address to finish setting up your DX Connect account.",
  true,
);

export default function VerifyEmail() {
  return <PageClient />;
}
