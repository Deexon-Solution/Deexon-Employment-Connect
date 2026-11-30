import { PublicShell } from "@/components/shells";
import { Skeleton } from "@/components/ui";

export default function VacanciesLoading() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <Skeleton className="h-10 w-64" />
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
        </div>
      </div>
    </PublicShell>
  );
}
