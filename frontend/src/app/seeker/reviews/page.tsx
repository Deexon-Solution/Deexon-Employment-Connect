import { pageMetadata } from "@/lib/metadata";
import PageClient from "./page-client";

export const metadata = pageMetadata(
  "Reviews",
  "Review a confirmed placement and read reviews you have written on Deexon.",
  true,
);

export default function Reviews() {
  return <PageClient />;
}
