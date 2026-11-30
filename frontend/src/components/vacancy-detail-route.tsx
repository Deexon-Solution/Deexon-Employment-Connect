"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { VacancyDetail } from "@/components/vacancies";
import { ErrorState, NotFoundState, Skeleton } from "@/components/ui";
import { isNotFoundError } from "@/lib/errors";
import { getVacancy } from "@/services/seeker";

export function VacancyDetailRoute({
  backHref,
  backLabel,
}: {
  backHref: string;
  backLabel: string;
}) {
  const { slug } = useParams<{ slug: string }>();
  const query = useQuery({ queryKey: ["vacancy", slug], queryFn: () => getVacancy(slug) });

  if (query.isPending) {
    return <Skeleton className="h-96" />;
  }
  if (query.isError) {
    return isNotFoundError(query.error) ? (
      <NotFoundState
        title="Vacancy not found"
        message="This vacancy does not exist or has been removed."
        href={backHref}
        actionLabel={backLabel}
      />
    ) : (
      <ErrorState onRetry={() => query.refetch()} />
    );
  }
  return <VacancyDetail vacancy={query.data} />;
}
