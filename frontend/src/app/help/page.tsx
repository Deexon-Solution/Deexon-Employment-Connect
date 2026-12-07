import { pageMetadata } from "@/lib/metadata";
import { PublicShell } from "@/components/shells";
import { Card } from "@/components/ui";

export const metadata = pageMetadata(
  "Help and FAQ",
  "Answers about applying, verified employers, accommodation terms, reporting listings, and " +
    "platform safety.",
);

export default function Help() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <p className="font-mono text-xs uppercase tracking-[.18em] text-accent-text">Help</p>
        <h1 className="mt-3 text-4xl">Frequently asked questions</h1>
        <div className="mt-8 grid gap-4">
          <Card>
            <h2 className="text-xl">Do I pay to apply?</h2>
            <p className="mt-2 text-secondary">
              No. Deexon is a connection platform and never handles payments.
            </p>
          </Card>
          <Card>
            <h2 className="text-xl">How do I know an employer is verified?</h2>
            <p className="mt-2 text-secondary">
              Look for the verified employer badge and confirm the agreed terms in your offer.
            </p>
          </Card>
          <Card>
            <h2 className="text-xl">How do I report a listing?</h2>
            <p className="mt-2 text-secondary">
              Use Report this listing on the vacancy detail page.
            </p>
          </Card>
        </div>
      </div>
    </PublicShell>
  );
}
