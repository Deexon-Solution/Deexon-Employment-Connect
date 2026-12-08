import { pageMetadata } from "@/lib/metadata";
import { ButtonLink } from "@/components/ui";
import { PublicShell } from "@/components/shells";

export const metadata = pageMetadata(
  "Employer tools",
  "Employer account approval and vacancy management tools are coming soon to DX Connect.",
);

export default function Employer() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-4xl">The employer experience is coming soon</h1>
        <p className="mt-4 text-secondary">
          Employer account approval and vacancy tools will be added next.
        </p>
        <ButtonLink href="/" className="mt-8">
          Back home
        </ButtonLink>
      </div>
    </PublicShell>
  );
}
