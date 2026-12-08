import { pageMetadata } from "@/lib/metadata";
import PageClient from "./page-client";

export const metadata = pageMetadata(
  "Offers and placements",
  "Review agreed offer terms and confirm placements on DX Connect.",
  true,
);

export default function Offers() {
  return <PageClient />;
}
