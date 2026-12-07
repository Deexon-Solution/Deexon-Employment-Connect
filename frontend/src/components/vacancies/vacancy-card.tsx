"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, MapPin, ShieldCheck } from "lucide-react";

import { Card, Chip, StatusBadge } from "@/components/ui";
import { cn } from "@/components/ui/cn";
import { useNow } from "@/hooks/use-now";
import { DAY_MS } from "@/lib/constants";
import { formatDate, formatRelativeDays } from "@/lib/format";
import { useAuth } from "@/services/auth";
import { getEmployer, getSavedIds, saveVacancy } from "@/services/seeker";
import type { Vacancy } from "@/types";
import { VacancyCardActions } from "@/components/vacancies/vacancy-card-actions";

export function VacancyCard({ vacancy, reasons = [] }: { vacancy: Vacancy; reasons?: string[] }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const now = useNow();
  const [isSaved, setIsSaved] = useState(() => getSavedIds().has(vacancy.id));
  const [saveError, setSaveError] = useState("");
  const employer = getEmployer(vacancy.employerId);
  const closingTime = new Date(vacancy.closingDate).getTime();
  const closed = vacancy.status === "CLOSED" || (now !== null && closingTime < now.getTime());
  const days = now === null ? null : Math.ceil((closingTime - now.getTime()) / DAY_MS);
  const closingSoon = now !== null && !closed && days !== null && days <= 7;
  const accommodationDetails = [
    vacancy.accommodation.sharing,
    vacancy.accommodation.cost,
    vacancy.accommodation.distance,
  ].join(" · ");

  async function save() {
    if (!user) {
      router.push(`/sign-in?next=${encodeURIComponent(`/vacancies/${vacancy.slug}`)}`);
      return;
    }
    try {
      const next = await saveVacancy(vacancy.id);
      setIsSaved(next);
      setSaveError("");
      queryClient.invalidateQueries({ queryKey: ["seeker-jobs"] });
      queryClient.invalidateQueries({ queryKey: ["saved-vacancies"] });
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Unable to update saved vacancies.");
    }
  }

  function applyForVacancy() {
    router.push(
      user
        ? `/seeker/jobs/${vacancy.slug}`
        : `/sign-in?next=${encodeURIComponent(`/vacancies/${vacancy.slug}`)}`,
    );
  }

  return (
    <Card className="relative flex h-full flex-col">
      <div className="absolute right-4 top-4 flex flex-col items-end gap-2">
        {vacancy.ownVacancy ? (
          <span
            className={cn(
              "inline-flex rounded-full bg-surface-sunken px-2.5 py-1 text-xs",
              "tracking-[.08em] text-secondary",
            )}
          >
            Your vacancy
          </span>
        ) : (
          <StatusBadge status={closed ? "CLOSED" : "OPEN"} tone={closed ? "danger" : "success"} />
        )}
      </div>
      <p className="pr-20 text-xs text-muted">
        {vacancy.category} ·{" "}
        <time dateTime={vacancy.postedDate}>{formatDate(vacancy.postedDate)}</time>
      </p>
      <Link href={`/vacancies/${vacancy.slug}`} className="mt-3 block">
        <h2 className="text-xl">{vacancy.title}</h2>
      </Link>
      <p className="mt-2 flex items-center gap-2 text-sm text-secondary">
        <span>{employer?.name}</span>
        {employer?.verificationStatus === "VERIFIED" && (
          <ShieldCheck className="size-4 text-success" aria-label="Verified employer" />
        )}
      </p>
      <p className="mt-2 flex items-center gap-2 text-sm text-secondary">
        <MapPin className="size-4" aria-hidden="true" />
        {vacancy.location} · {vacancy.jobType}
      </p>
      <p className="mt-3 text-sm text-secondary">{vacancy.salaryTerms}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {vacancy.skills.map((skill) => (
          <Chip key={skill}>{skill}</Chip>
        ))}
      </div>
      <p className="mt-4 text-sm text-secondary">
        {vacancy.accommodation.provided ? accommodationDetails : "Accommodation not provided"}
      </p>
      {user?.seekerProfile?.needsAccommodation && vacancy.accommodation.provided && (
        <p className="mt-2 flex items-center gap-2 text-sm text-success">
          <CheckCircle2 className="size-4" aria-hidden="true" />
          Fits your accommodation needs
        </p>
      )}
      <p className={`mt-2 text-sm ${closingSoon ? "text-warning" : "text-muted"}`}>
        {closed ? (
          "Closed"
        ) : days !== null ? (
          `Closes ${formatRelativeDays(days)}`
        ) : (
          <>
            Closes <time dateTime={vacancy.closingDate}>{formatDate(vacancy.closingDate)}</time>
          </>
        )}
        {closingSoon && <span className="ml-2 text-xs font-semibold">Closing soon</span>}
      </p>
      <VacancyCardActions
        vacancy={vacancy}
        closed={closed}
        isSaved={isSaved}
        saveError={saveError}
        reasons={reasons}
        onApply={applyForVacancy}
        onSave={save}
      />
    </Card>
  );
}
