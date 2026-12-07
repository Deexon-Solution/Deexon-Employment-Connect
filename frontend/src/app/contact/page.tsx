import { pageMetadata } from "@/lib/metadata";
import { PublicShell } from "@/components/shells";

export const metadata = pageMetadata(
  "Contact support",
  "Contact Deexon support for help with vacancies, applications, or account safety.",
);

export default function Contact() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <p className="font-mono text-xs uppercase tracking-[.18em] text-accent-text">Contact</p>
        <h1 className="mt-3 text-4xl">Reach support</h1>
        <p className="mt-5 text-secondary">
          Email support@example.com and include the vacancy or application reference if relevant.
        </p>
      </div>
    </PublicShell>
  );
}
