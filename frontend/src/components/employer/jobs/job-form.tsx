"use client";

import { useQuery } from "@tanstack/react-query";

import { EmployerLoading } from "@/components/employer/employer-loading";
import { EMPLOYER_ROUTES } from "@/components/employer/employer-routes";
import { canEditVacancy } from "@/components/employer/jobs/job-tabs";
import { useEmployerProfile } from "@/components/employer/use-employer-profile";
import { ButtonLink, ErrorState, Note } from "@/components/ui";
import { getMyVacancy } from "@/services/employer/vacancies";
import { employerKeys } from "@/services/employer/query-keys";
import { useAuth } from "@/services/auth";

import { JobFormFields } from "./job-form-fields";
import { createEmptyJobValues, toJobFormValues } from "./job-form-values";

type JobFormProps = {
  /** Loads values for this job, or starts blank for a new job. */
  vacancyId?: string;
};

/** Loads the job and profile before rendering the posting form. */
export function JobForm({ vacancyId }: JobFormProps) {
  const { user } = useAuth();
  const keys = user ? employerKeys.forUser(user.id) : null;
  const { data: profile, isPending: isProfilePending } = useEmployerProfile(user?.id);
  const {
    data: vacancy,
    isPending: isVacancyPending,
    isError,
    refetch,
  } = useQuery({
    queryKey: keys && vacancyId ? keys.vacancy(vacancyId) : ["employer", "job-form", vacancyId],
    queryFn: () => getMyVacancy(vacancyId ?? ""),
    enabled: Boolean(user && vacancyId),
  });

  if (!user || isProfilePending || (vacancyId && isVacancyPending)) {
    return <EmployerLoading label="Loading the job form" />;
  }
  if (isError) {
    return <ErrorState message="We couldn't load this job." onRetry={() => void refetch()} />;
  }
  if (vacancy && !canEditVacancy(vacancy)) {
    return (
      <div className="grid max-w-[640px] gap-6">
        <Note>This job cannot be edited in its current status.</Note>
        <ButtonLink
          href={`${EMPLOYER_ROUTES.jobs}/${encodeURIComponent(vacancy.id)}`}
          prefetch={false}
          variant="outline"
        >
          View this job
        </ButtonLink>
      </div>
    );
  }

  return (
    <JobFormFields
      key={vacancy?.id ?? "new"}
      initialValues={vacancy ? toJobFormValues(vacancy) : createEmptyJobValues()}
      vacancyId={vacancy?.id}
      employerId={profile?.id ?? user.employerProfileId ?? ""}
      isVerified={profile?.verificationStatus === "VERIFIED"}
    />
  );
}
