import Link from "next/link";
import { SectionLabel } from "@/components/ui";
import { PublicShell } from "@/components/shells";
import { pageMetadata } from "@/lib/metadata";
import FaqList from "./faq-list";

export const metadata = pageMetadata(
  "Help — DX Connect",
  "Answers about applying, accommodation details, verified employers, placements, reviews, your account, and contacting support.",
);

export default function Help() {
  return (
    <PublicShell>
      <div className="container-page flex flex-col gap-[22px] py-16 sm:py-24">
        <SectionLabel label="HELP" />
        <h1 className="m-0 font-display text-[56px] leading-[0.9] uppercase">HELP</h1>
        <p className="mt-5 text-[15px] leading-[1.7] text-secondary max-w-[36em]">
          Browse the questions below. If you cannot find what you need, contact us at the bottom.
        </p>
        <FaqList />
        <div className="mt-[60px] flex flex-col gap-3 items-start">
          <p className="m-0 font-display text-[28px] uppercase leading-none">STILL NEED HELP?</p>
          <Link href="/contact" className="underline underline-offset-2">
            CONTACT US →
          </Link>
        </div>
      </div>
    </PublicShell>
  );
}
