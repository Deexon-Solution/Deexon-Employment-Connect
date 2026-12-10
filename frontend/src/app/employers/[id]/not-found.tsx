import { PublicShell } from "@/components/shells";
import { NotFoundState } from "@/components/ui";

export default function EmployerNotFound() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <NotFoundState
          title="EMPLOYER NOT FOUND"
          message="This employer profile is not available."
          href="/vacancies"
          actionLabel="FIND JOBS"
        />
      </div>
    </PublicShell>
  );
}
