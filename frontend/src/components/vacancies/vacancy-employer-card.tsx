import { Button, Card } from "@/components/ui";
import type { Employer } from "@/types";

export function VacancyEmployerCard({
  employer,
  closed,
  saveError,
  onApply,
  onSave,
  onReport,
}: {
  employer?: Employer;
  closed: boolean;
  saveError: string;
  onApply: () => void;
  onSave: () => void;
  onReport: () => void;
}) {
  return (
    <aside>
      <Card>
        <h2 className="text-xl">{employer?.name}</h2>
        <p className="mt-2 text-secondary">{employer?.description}</p>
        <p className="mt-3 text-sm">
          {employer?.verificationStatus === "VERIFIED"
            ? "Verified employer"
            : "Verification pending"}{" "}
          · Rating {employer?.averageRating || "—"}
        </p>
        <Button className="mt-5 w-full" disabled={closed} onClick={onApply}>
          {closed ? "Applications closed" : "Apply"}
        </Button>
        <Button variant="outline" className="mt-3 w-full" onClick={onSave}>
          Save vacancy
        </Button>
        {saveError && (
          <p className="mt-3 text-sm text-danger" role="alert">
            {saveError}
          </p>
        )}
        <button className="mt-4 w-full text-sm text-danger underline" onClick={onReport}>
          Report this listing
        </button>
        <p className="mt-5 text-sm text-secondary">No upfront fees are ever required.</p>
      </Card>
    </aside>
  );
}
