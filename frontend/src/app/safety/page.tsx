import { supportEmail } from "@/lib/site";
import { pageMetadata } from "@/lib/metadata";
import { PublicShell } from "@/components/shells";
import { Card, SectionLabel } from "@/components/ui";

const rules = [
  {
    lead: "Never pay to apply",
    body: "No real employer asks for money to apply, to train, or for a room. If anyone asks, report the listing.",
  },
  {
    lead: "Check the verified mark",
    body: "Only deal with employers showing the verified employer badge. Verification means their business details and documents have been checked.",
  },
  {
    lead: "Read the accommodation terms before you travel",
    body: "Confirm the room, sharing, cost, and distance in the offer before you accept and move.",
  },
  {
    lead: "Keep documents and bank details off chat",
    body: "Never share your ID, passport, or bank details in messages. Agree pay and terms in the offer instead.",
  },
  {
    lead: "Meet in public or at the workplace",
    body: "Meet at the workplace or another public place for the first time, and tell someone where you are going.",
  },
  {
    lead: "Report anything that feels wrong",
    body: "Use Report this listing on any job page, or contact us and we will look into it.",
  },
];

export const metadata = pageMetadata(
  "Stay safe — DX Connect",
  "Safety guidance for job seekers: never pay to apply, check the verified employer badge, and report listings that feel wrong.",
);

export default function Safety() {
  const email = supportEmail || (process.env.NODE_ENV === "development" ? "[support email]" : "");

  return (
    <PublicShell>
      <div className="container-page flex flex-col gap-[22px] py-16 sm:py-24">
        <SectionLabel label="SAFETY" />
        <h1 className="m-0 font-display text-[48px] leading-[1.02] sm:text-[56px]">Stay safe</h1>
        <p className="mt-5 text-[15px] leading-[1.7] text-secondary max-w-[36em]">
          DX Connect is free for job seekers. Real employers never ask you to pay to apply, to
          train, or for a room. Here is how to stay safe while using the platform.
        </p>
        <div data-reveal-children="" className="mt-[60px] grid gap-[22px] md:grid-cols-2">
          {rules.map((rule, index) => (
            <article key={rule.lead} className="flex flex-col gap-3">
              <p className="m-0 font-display text-[24px] leading-none">
                {String(index + 1).padStart(2, "0")}
              </p>
              <p className="m-0 font-bold text-[15px]">{rule.lead}</p>
              <p className="m-0 text-[15px] leading-[1.7] text-secondary max-w-[36em]">
                {rule.body}
              </p>
            </article>
          ))}
        </div>
        <Card tone="dark" className="mt-[60px] p-[30px]">
          <p className="m-0 font-display text-[40px] leading-none text-on-dark">
            No upfront fees. ever.
          </p>
        </Card>
        {email && (
          <p className="mt-[60px] text-[15px] leading-[1.7] text-secondary">
            Need help? Email {email}.
          </p>
        )}
      </div>
    </PublicShell>
  );
}
