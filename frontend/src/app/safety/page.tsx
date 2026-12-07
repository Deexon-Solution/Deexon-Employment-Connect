import { pageMetadata } from "@/lib/metadata";
import { PublicShell } from "@/components/shells";
import { Card } from "@/components/ui";

export const metadata = pageMetadata(
  "Safety tips",
  "Safety guidance for job seekers using Deexon, including accommodation checks, verification, " +
    "and reporting.",
);

export default function Safety() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <p className="font-mono text-xs uppercase tracking-[.18em] text-accent-text">Safety tips</p>
        <h1 className="mt-3 text-4xl">Stay safe while connecting</h1>
        <Card className="mt-8">
          <ul className="grid gap-5 text-secondary">
            <li>No upfront fees are ever required.</li>
            <li>Check the verified employer badge before proceeding.</li>
            <li>Confirm accommodation terms in the offer before moving.</li>
            <li>Never share bank or ID details through the platform.</li>
            <li>Report a listing from its vacancy detail page.</li>
            <li>For support, email support@example.com.</li>
          </ul>
        </Card>
      </div>
    </PublicShell>
  );
}
