import type { Metadata } from "next";
import { PublicShell } from "@/components/shells";

export const metadata: Metadata = {
  title: { absolute: "Find trusted jobs across Nigeria | Deexon Employment Connects" },
  description:
    "Connect with verified employers, compare accommodation terms, " +
    "and apply for jobs across Nigeria.",
};

export default function Home() {
  return (
    <PublicShell mainClassName="grid place-items-center px-3 py-16 sm:px-6">
      <div className="text-center">
        <span aria-hidden="true" className="mx-auto mb-5 block h-1 w-12 rounded-full bg-accent" />
        <h1 className="text-[clamp(1.75rem,3.5vw,2.5rem)] text-balance">
          Landing page coming soon
        </h1>
      </div>
    </PublicShell>
  );
}
