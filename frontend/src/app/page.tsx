import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { ArrowRight, House, Search, ShieldCheck } from "lucide-react";
import { CityAtlas } from "@/components/landing/city-atlas";
import { JobDirectory } from "@/components/landing/job-directory";
import { PublicShell } from "@/components/shells";
import { Button, ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: { absolute: "Find trusted jobs across Nigeria | Deexon Employment Connects" },
  description:
    "Connect with verified employers, compare accommodation terms, " +
    "and apply for jobs across Nigeria.",
};

export default function Home() {
  return (
    <PublicShell>
      <section
        aria-labelledby="home-title"
        className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 sm:py-14
          lg:grid-cols-[1.2fr_1fr] lg:gap-14 lg:py-16"
      >
        <div className="min-w-0">
          <p
            className="flex items-center gap-3 font-mono text-xs font-medium uppercase
            tracking-[.18em] text-accent-text"
          >
            <span aria-hidden="true" className="h-px w-8 bg-accent-text" /> Jobs across Nigeria
          </p>
          <h1 id="home-title" className="mt-5 text-balance">
            Find work. <span className="block text-accent-text">Settle in.</span>
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-secondary sm:text-lg">
            Find a role that fits your skills. Compare locations, check the employer, and see
            whether accommodation is included before you apply.
          </p>
          <Form
            action="/vacancies"
            role="search"
            aria-label="Search vacancies"
            className="mt-6 flex max-w-lg flex-wrap gap-2 rounded-xl border border-border
              bg-surface p-2 sm:flex-nowrap"
          >
            <label className="flex min-h-11 min-w-36 flex-1 items-center gap-2 px-2">
              <Search aria-hidden="true" className="size-5 shrink-0 text-secondary" />
              <span className="sr-only">Job title or keyword</span>
              <input
                name="search"
                type="search"
                placeholder="Job title"
                className="min-h-11 w-full rounded-sm bg-surface text-base placeholder:text-muted"
              />
            </label>
            <Button type="submit">Find jobs</Button>
          </Form>
          <Link
            href="/vacancies"
            className="mt-2 inline-flex min-h-11 items-center gap-2
            rounded-sm font-semibold text-accent-text hover:underline"
          >
            Browse all vacancies <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <CityAtlas />
      </section>
      <JobDirectory />
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:py-14">
        <section className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
          <House aria-hidden="true" className="size-7 text-accent-text" />
          <h2 className="mt-4 text-[clamp(1.375rem,3vw,1.75rem)] font-bold">Moving for work?</h2>
          <p className="mt-3 max-w-lg leading-relaxed text-secondary">
            Look for roles with accommodation. Check whether a room is shared, how far it is from
            work, and which costs you would cover.
          </p>
          <Link
            href="/vacancies?accommodationProvided=yes"
            className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-sm font-semibold
              text-accent-text hover:underline"
          >
            Jobs with accommodation <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
          </Link>
        </section>
        <section className="rounded-2xl border border-border bg-accent-soft p-6 sm:p-8">
          <ShieldCheck aria-hidden="true" className="size-7 text-accent-soft-text" />
          <h2 className="mt-4 text-[clamp(1.375rem,3vw,1.75rem)] font-bold">Before you apply</h2>
          <p className="mt-3 max-w-lg leading-relaxed text-secondary">
            Look for the verified employer badge and read the offer carefully. When you find a good
            fit, create a profile to save the role or apply.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
            <ButtonLink href="/sign-up">Create an account</ButtonLink>
            <Link
              href="/safety"
              className="inline-flex min-h-11 items-center rounded-sm
              font-semibold text-accent-soft-text underline underline-offset-4"
            >
              Read safety tips
            </Link>
          </div>
        </section>
      </div>
    </PublicShell>
  );
}
