import Link from "next/link";

import { PageHeader } from "@/components/ui";
import { PublicShell } from "@/components/shells";
import { pageMetadata } from "@/lib/metadata";

const devOnly = process.env.NODE_ENV === "development";

const sections = [
  {
    id: "about",
    number: 1,
    heading: "About these terms",
    body: "DX Connect connects job seekers and employers. It does not process payments, wages, payouts, or referral rewards. Pay and conditions are agreed directly between you and the employer.",
  },
  {
    id: "using-the-platform",
    number: 2,
    heading: "Using the platform",
    body: "Create an account to apply for jobs or post vacancies. Keep your login details secure and do not share them with anyone else.",
  },
  {
    id: "employer-verification",
    number: 3,
    heading: "Employer verification",
    body: "Employers are checked before they can post jobs. Verification covers business details and documents, and only verified employers can list vacancies.",
  },
  {
    id: "payments",
    number: 4,
    heading: "Payments",
    body: "DX Connect does not collect or hold payments. Pay is agreed between you and the employer and is paid directly, outside the platform.",
  },
  {
    id: "reports",
    number: 5,
    heading: "Reports and safety",
    body: "Report any listing from its job page if something feels wrong. Reports go to our support team and are treated confidentially.",
  },
  {
    id: "changes",
    number: 6,
    heading: "Changes to these terms",
    body: "We may update these terms from time to time. Continued use of the platform means you accept the updated terms.",
  },
];

export const metadata = pageMetadata(
  "Terms of use — DX Connect",
  "The terms for using DX Connect to connect job seekers and employers. DX Connect does not handle payments or wages.",
);

export default function Terms() {
  return (
    <PublicShell>
      <div className="container-page py-16 sm:py-24">
        <PageHeader eyebrow="LEGAL" title="Terms of use" />
        {devOnly && (
          <p className="mt-6 text-[13px] text-warning">Last updated [date pending legal review]</p>
        )}
        <div className="mt-[60px] grid gap-[22px] min-[960px]:grid-cols-[220px_minmax(0,1fr)] min-[960px]:gap-12">
          <nav className="flex flex-col gap-2 mb-[60px] min-[960px]:mb-0 min-[960px]:sticky min-[960px]:top-28">
            {sections.map((section) => (
              <Link
                key={section.id}
                href={`#${section.id}`}
                className="text-[13px] text-secondary hover:text-ink"
              >
                {section.number}. {section.heading}
              </Link>
            ))}
          </nav>
          <article data-reveal-children="" className="space-y-[44px] max-w-[42em]">
            {sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className="border-b border-border pb-[30px] last:border-b-0"
              >
                <h2 className="m-0 mb-4 font-display text-[28px] leading-tight">
                  {section.number}. {section.heading}
                </h2>
                <p className="m-0 text-[15px] leading-[1.7] text-secondary max-w-[42em]">
                  {section.body}
                </p>
              </section>
            ))}
          </article>
        </div>
        {devOnly && (
          <p className="mt-[60px] text-[13px] font-bold text-warning">
            [Legal text to be reviewed by the company&rsquo;s lawyer]
          </p>
        )}
      </div>
    </PublicShell>
  );
}
