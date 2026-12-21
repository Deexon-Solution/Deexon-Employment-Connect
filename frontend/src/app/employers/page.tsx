import Image from "next/image";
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
        <section className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div className="flex flex-col gap-6">
            <SectionLabel label="For employers" />
            <h1 className="m-0 text-[clamp(44px,6vw,80px)] leading-[1]">
              <span className="block">Hire people who can start,</span>
              <em className="block text-accent">and settle in.</em>
            </h1>
            <p className="m-0 max-w-[36em] text-[16px] leading-[1.7] text-secondary">
              Post jobs with the accommodation you offer. We check every business first, so job
              seekers trust what they see.
            </p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/sign-up?role=employer" variant="primary">
                Get started →
              </ButtonLink>
              <ButtonLink href="/sign-in" variant="outline">
                Sign in
              </ButtonLink>
            </div>
          </div>
          <div className="enter-fade relative h-[340px] overflow-hidden rounded-[36px] bg-surface-sunken sm:h-[460px]">
            <Image
              src="/images/work/hospitality-1.webp"
              alt="Restaurant staff working together at the counter"
              fill
              priority
              sizes="(max-width: 1023px) 100vw, 45vw"
              className="object-cover"
            />
          </div>
        </section>

        <section className="mt-[60px]">
          <SectionLabel label="How it works for employers" />
          <div data-reveal-children="" className="mt-8 grid gap-[22px] md:grid-cols-2">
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
          <p className="m-0 font-display text-[28px] leading-none text-on-dark">
            No fees to job seekers. No payments on the platform.
          </p>
          <p className="mt-4 text-[15px] leading-[1.7] text-on-dark-muted max-w-[36em]">
            Verification protects job seekers: we check business details and documents before any
            job is shown, and accommodation terms are stated up front so there are no surprises
            after someone accepts.
          </p>
        </Card>

        <section className="mt-[60px]">
          <h2 className="m-0 font-display text-[28px] leading-none">
            What you need to get verified
          </h2>
          <ul className="mt-5 gap-3 text-[15px] leading-[1.7] list-disc list-inside text-secondary max-w-[36em]">
            <li>Your business name and address.</li>
            <li>A contact person for the business.</li>
            <li>Your CAC registration number, if the business is registered.</li>
            <li>A supporting document, such as the CAC certificate or a government ID.</li>
          </ul>
        </section>

        <section className="mt-[60px] flex flex-col gap-4 items-start">
          <h2 className="m-0 font-display text-[28px] leading-none">Ready to hire?</h2>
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
