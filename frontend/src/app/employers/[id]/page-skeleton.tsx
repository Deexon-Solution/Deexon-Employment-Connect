import { VacancyCardSkeleton } from "@/components/vacancies/vacancy-card";

export default function EmployerProfileSkeleton() {
  return (
    <div className="container-page py-16 sm:py-24">
      <div className="flex flex-col gap-[22px]">
        <div className="flex gap-4">
          <span className="h-24 w-24 shrink-0 rounded-full bg-surface-sunken" aria-hidden="true" />
          <div className="flex flex-col gap-4">
            <span className="h-6 shrink-0 w-[30%] bg-surface-sunken" aria-hidden="true" />
            <span className="h-4 shrink-0 w-[60%] bg-surface-sunken" aria-hidden="true" />
          </div>
        </div>
        <div className="mt-[60px] grid gap-[22px]">
          <VacancyCardSkeleton />
          <VacancyCardSkeleton />
        </div>
      </div>
    </div>
  );
}
