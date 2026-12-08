import { pageMetadata } from "@/lib/metadata";
import PageClient from "./page-client";

export const metadata = pageMetadata(
  "Profile",
  "Manage your skills, experience, documents, and accommodation preferences on DX Connect.",
  true,
);

export default function Profile() {
  return <PageClient />;
}
