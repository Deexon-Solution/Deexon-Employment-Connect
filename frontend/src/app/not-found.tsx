import { PublicShell } from "@/components/shells";
import { NotFoundState } from "@/components/ui";

export default function NotFound() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <NotFoundState
          code="404"
          title="THIS PAGE MOVED OR CLOSED"
          message="The job may have been filled. Search for similar work instead."
          href="/vacancies"
          actionLabel="FIND JOBS →"
        />
      </div>
    </PublicShell>
  );
}
