import { pageMetadata } from "@/lib/metadata";
import PageClient from "./page-client";

export const instant = false;

export const metadata = pageMetadata(
  "Dashboard",
  "Review your Deexon applications, saved vacancies, offers, and profile completion steps.",
  true,
);

export default function Dashboard() {
  return <PageClient />;
}
