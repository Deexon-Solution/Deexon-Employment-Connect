import type { Metadata } from "next";
import { PublicShell } from "@/components/shells";

export const metadata: Metadata = {
  title: { absolute: "Find trusted jobs across Nigeria | Deexon Employment Connects" },
  description:
    "Connect with verified employers, compare accommodation terms, and " +
    "apply for jobs across Nigeria.",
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
