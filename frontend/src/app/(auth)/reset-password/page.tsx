import { pageMetadata } from "@/lib/metadata";
import PageClient from "./page-client";

export const metadata = pageMetadata(
  "Reset password",
  "Request a password reset link or choose a new DX Connect password.",
  true,
);

export default function ResetPassword() {
  return <PageClient />;
}
