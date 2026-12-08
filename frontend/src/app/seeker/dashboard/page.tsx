import { pageMetadata } from "@/lib/metadata";
import PageClient from "./page-client";

export const metadata = pageMetadata(
  "Dashboard",
  "Review your DX Connect applications, saved vacancies, offers, and profile completion steps.",
  true,
);

export default function Dashboard() {
  return <PageClient />;
}
