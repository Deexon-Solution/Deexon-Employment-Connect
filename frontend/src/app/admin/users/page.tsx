import { pageMetadata } from "@/lib/metadata";
import PageClient from "./page-client";

export const metadata = pageMetadata(
  "Users",
  "Search DX Connect accounts and enable or disable them.",
  true,
);

/** Renders the admin users route. */
export default function UsersPage() {
  return <PageClient />;
}
