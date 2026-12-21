import Link from "next/link";

import { PageHeader } from "@/components/ui";
import { PublicShell } from "@/components/shells";
import { pageMetadata } from "@/lib/metadata";

const devOnly = process.env.NODE_ENV === "development";

const sections = [
  {
    id: "what-we-collect",
    number: 1,
    heading: "What we collect",
    body: "We collect profile and application information to connect job seekers with employers and to support account safety. This includes your name, contact details, skills, CV, and the jobs you apply to.",
  },
  {
    id: "how-we-use-it",
    number: 2,
    heading: "How we use it",
    body: "Your information is used to match you with vacancies, share applications with employers you apply to, verify accounts, and keep the platform safe. We do not sell your personal data.",
  },
  {
    id: "nigeria-data-protection-act",
    number: 3,
    heading: "Nigeria Data Protection Act",
    body: "We handle personal data in line with the Nigeria Data Protection Act, including keeping it accurate, secure, and only for as long as needed.",
  },
  {
    id: "cookies",
    number: 4,
    heading: "Cookies",
    body: "The app uses essential cookies and local storage for sign-in and to remember your preferences. No tracking or advertising cookies are used.",
  },
  {
    id: "your-privacy-choices",
    number: 5,
    heading: "Your privacy choices",
    body: "You can edit your profile, sign out of your account, and ask us to delete your data by contacting support. Essential cookies and local storage are needed to use the app.",
  },
];

export const metadata = pageMetadata(
  "Privacy — DX Connect",
  "How DX Connect uses profile and application information to connect job seekers with employers safely.",
);

export default function Privacy() {
  return (
    <PublicShell>
      <div className="container-page py-16 sm:py-24">
        <PageHeader eyebrow="LEGAL" title="Privacy" />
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
