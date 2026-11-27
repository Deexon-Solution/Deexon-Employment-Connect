import { pageMetadata } from "@/lib/metadata";
import PageClient from "./page-client";

export const metadata = pageMetadata(
  "Sign in",
  "Sign in to your Deexon account.",
  true,
);

export default function SignIn() {
  return <PageClient />;
}
