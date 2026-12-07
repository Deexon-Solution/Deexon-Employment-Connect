import type { Metadata } from "next";
import { PublicShell } from "@/components/shells";

export const metadata: Metadata = {
  title: { absolute: "Find trusted jobs across Nigeria | DX Connect" },
  description:
    "Jobs from verified employers across Nigeria, with the accommodation shown before you apply.",
};

export default function Home() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <p>Landing page coming soon</p>
      </div>
    </PublicShell>
  );
}
