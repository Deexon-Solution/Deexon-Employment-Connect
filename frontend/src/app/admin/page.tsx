import { pageMetadata } from "@/lib/metadata";
import PageClient from "./page-client";

export const metadata = pageMetadata(
  "Admin dashboard",
  "Review DX Connect queues waiting for staff attention.",
  true,
);

/** Renders the admin dashboard route. */
export default function AdminDashboardPage() {
  return <PageClient />;
}
