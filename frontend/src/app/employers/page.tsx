import { ButtonLink, Card, SectionLabel, SectionNumber } from "@/components/ui";
import { PublicShell } from "@/components/shells";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Hire people — DX Connect",
  "Post jobs with the accommodation you offer. DX Connect checks every business first, so job seekers trust what they see.",
);

const steps = [
  {
    number: "01",
    title: "Register your business",
    description:
      "Create your employer account and add your business name, address, and a contact person.",
  },
  {
    number: "02",
    title: "Get verified",
    description:
      "We check your details and documents before any job you post is shown to job seekers.",
  },
  {
    number: "03",
    title: "Post a job with the accommodation",
    description:
      "List the role, pay, and the accommodation terms: room, sharing, cost, distance, and what is included.",
  },
  {
    number: "04",
    title: "Review applicants, interview, offer and confirm",
    description:
      "Shortlist applicants, interview, make an offer, and confirm the placement once terms are agreed.",
  },
];

export default function EmployersPage() {
  return (
    <PublicShell>
      <div className="container-page flex flex-col gap-[22px] py-16 sm:py-24">
        <section className="flex flex-col gap-4">
          <SectionLabel label="FOR EMPLOYERS" />
          <div className="inline-block relative self-start mb-[44px]">
            <h1 className="m-0 font-display text-[56px] leading-[0.9] uppercase">
              HIRE PEOPLE
              <br />
              WHO CAN START
            </h1>
            <p
              aria-hidden="true"
              className="absolute right-0 top-[100%] -mt-[1px] font-script script-accent text-[44px] leading-none"
            >
              and settle in
            </p>
          </div>
          <p className="mt-5 text-[15px] leading-[1.7] text-secondary max-w-[36em]">
            Post jobs with the accommodation you offer. We check every business first, so job
            seekers trust what they see.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/sign-up?role=employer" variant="primary">
              GET STARTED →
            </ButtonLink>
            <ButtonLink href="/sign-in" variant="outline">
              SIGN IN
            </ButtonLink>
          </div>
        </section>

        <section className="mt-[60px]">
          <SectionLabel label="HOW IT WORKS FOR EMPLOYERS" />
          <div className="mt-8 grid gap-[22px] md:grid-cols-2">
            {steps.map((step) => (
              <article key={step.number} className="flex flex-col gap-4">
                <div className="flex items-baseline gap-4">
                  <SectionNumber value={step.number} className="text-[56px] leading-none" />
                  <span className="font-semibold text-[17px] leading-[1.5]">{step.title}</span>
                </div>
                <p className="text-[15px] leading-[1.7] text-secondary max-w-[36em]">
                  {step.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <Card tone="dark" className="mt-[60px] p-[30px]">
          <p className="m-0 font-display text-[28px] leading-none uppercase text-on-dark">
            NO FEES TO JOB SEEKERS. NO PAYMENTS ON THE PLATFORM.
          </p>
          <p className="mt-4 text-[15px] leading-[1.7] text-on-dark-muted max-w-[36em]">
            Verification protects job seekers: we check business details and documents before any
            job is shown, and accommodation terms are stated up front so there are no surprises
            after someone accepts.
          </p>
        </Card>

        <section className="mt-[60px]">
          <h2 className="m-0 font-display text-[28px] leading-none uppercase">
            WHAT YOU NEED TO GET VERIFIED
          </h2>
          <ul className="mt-5 gap-3 text-[15px] leading-[1.7] list-disc list-inside text-secondary max-w-[36em]">
            <li>Your business name and address.</li>
            <li>A contact person for the business.</li>
            <li>Your CAC registration number, if the business is registered.</li>
            <li>A supporting document, such as the CAC certificate or a government ID.</li>
          </ul>
        </section>

        <section className="mt-[60px] flex flex-col gap-4 items-start">
          <h2 className="m-0 font-display text-[28px] leading-none uppercase">READY TO HIRE?</h2>
          <div className="mt-5 flex flex-wrap gap-3">
            <ButtonLink href="/sign-up?role=employer" variant="primary">
              GET STARTED →
            </ButtonLink>
            <ButtonLink href="/sign-in" variant="outline">
              SIGN IN
            </ButtonLink>
          </div>
        </section>
      </div>
    </PublicShell>
  );
}
