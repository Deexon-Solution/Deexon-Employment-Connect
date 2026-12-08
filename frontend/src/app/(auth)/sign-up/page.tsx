import { pageMetadata } from "@/lib/metadata";
import PageClient from "./page-client";

export const metadata = pageMetadata(
  "Create account",
  "Create a DX Connect job seeker account.",
  true,
);

export default function SignUp() {
  return <PageClient />;
}
