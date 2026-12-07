import { pageMetadata } from "@/lib/metadata";
import { PublicShell } from "@/components/shells";

export const metadata = pageMetadata(
  "Privacy",
  "How Deexon uses profile and application information to connect job seekers with employers " +
    "safely.",
  true,
);

export default function Privacy() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <p className="font-mono text-xs uppercase tracking-[.18em] text-warning">
          Draft pending legal review
        </p>
        <h1 className="mt-3 text-4xl">Privacy</h1>
        <p className="mt-5 text-secondary">
          We use profile and application information to connect job seekers with employers and
          support account safety. This draft is pending legal review.
        </p>
      </div>
    </PublicShell>
  );
}
