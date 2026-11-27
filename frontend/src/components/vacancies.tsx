"use client";

import Link from "next/link";
import { Bookmark, CheckCircle2, MapPin, ShieldCheck } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNow } from "@/hooks/use-now";
import { DAY_MS } from "@/lib/constants";
import { formatDate, formatRelativeDays } from "@/lib/format";
import { useAuth } from "@/services/auth";
import {
  apply,
  getEmployer,
  getSavedIds,
  reportListing,
  saveVacancy,
} from "@/services/seeker";
import {
  Button,
  Card,
  Chip,
  EmptyState,
  Field,
  Modal,
  Select,
  StatusBadge,
  Textarea,
  Toast,
} from "@/components/ui";
import type { Vacancy } from "@/types";

export function VacancyCard({
  vacancy,
  reasons = [],
}: {
  vacancy: Vacancy;
  reasons?: string[];
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const now = useNow();
  const [isSaved, setIsSaved] = useState(() => getSavedIds().has(vacancy.id));
  const [saveError, setSaveError] = useState("");
  const employer = getEmployer(vacancy.employerId);
  const closingTime = new Date(vacancy.closingDate).getTime();
  const closed =
    vacancy.status === "CLOSED" ||
    (now !== null && closingTime < now.getTime());
  const days =
    now === null
      ? null
      : Math.ceil((closingTime - now.getTime()) / DAY_MS);
  const closingSoon = now !== null && !closed && days !== null && days <= 7;

  async function save() {
    if (!user) {
      router.push(
        `/sign-in?next=${encodeURIComponent(`/vacancies/${vacancy.slug}`)}`,
      );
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

  return (
    <Card className="relative flex h-full flex-col">
      <div className="absolute right-4 top-4 flex flex-col items-end gap-2">
        {vacancy.ownVacancy ? (
          <span className="inline-flex rounded-full bg-surface-sunken px-2.5 py-1 text-xs tracking-[.08em] text-secondary">
            Your vacancy
          </span>
        ) : (
          <StatusBadge
            status={closed ? "CLOSED" : "OPEN"}
            tone={closed ? "danger" : "success"}
          />
        )}
      </div>
      <p className="pr-20 text-xs text-muted">
        {vacancy.category} ·{" "}
        <time dateTime={vacancy.postedDate}>
          {formatDate(vacancy.postedDate)}
        </time>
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
        {vacancy.accommodation.provided
          ? `${vacancy.accommodation.sharing} · ${vacancy.accommodation.cost} · ${vacancy.accommodation.distance}`
          : "Accommodation not provided"}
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
            Closes{" "}
            <time dateTime={vacancy.closingDate}>
              {formatDate(vacancy.closingDate)}
            </time>
          </>
        )}
        {closingSoon && <span className="ml-2 text-xs font-semibold">Closing soon</span>}
      </p>
      <div className="mt-auto flex gap-2 pt-5">
        <Button
          className="flex-1"
          disabled={closed || vacancy.ownVacancy}
          onClick={() =>
            router.push(
              user
                ? `/seeker/jobs/${vacancy.slug}`
                : `/sign-in?next=${encodeURIComponent(`/vacancies/${vacancy.slug}`)}`,
            )
          }
        >
          Apply
        </Button>
        <button
          className="rounded-lg border border-border p-3"
          aria-label="Save vacancy"
          onClick={save}
        >
          <Bookmark
            aria-hidden="true"
            className={`size-5 ${isSaved ? "fill-accent text-accent" : ""}`}
          />
        </button>
      </div>
      {saveError && (
        <p className="mt-3 text-sm text-danger" role="alert">
          {saveError}
        </p>
      )}
      {vacancy.ownVacancy && (
        <p className="mt-3 text-sm text-muted">
          You cannot apply to your own employer&apos;s vacancy.
        </p>
      )}
      {reasons.length > 0 && (
        <div className="mt-3">
          <p className="font-mono text-[11px] uppercase tracking-[.15em] text-muted">Why this matches</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {reasons.map((reason) => (
              <Chip key={reason}>{reason}</Chip>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}

export function VacancyList({
  vacancies,
  reasons,
  onClear,
  emptyTitle = "No vacancies match your filters",
  emptyAction,
}: {
  vacancies: Vacancy[];
  reasons?: Record<string, string[]>;
  onClear?: () => void;
  emptyTitle?: string;
  emptyAction?: React.ReactNode;
}) {
  if (!vacancies.length) {
    return (
      <EmptyState
        title={emptyTitle}
        action={emptyAction ?? (onClear ? <Button variant="outline" onClick={onClear}>Clear filters</Button> : undefined)}
      />
    );
  }
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {vacancies.map((vacancy) => (
        <VacancyCard
          key={vacancy.id}
          vacancy={vacancy}
          reasons={reasons?.[vacancy.id]}
        />
      ))}
    </div>
  );
}

export function VacancyDetail({ vacancy }: { vacancy: Vacancy }) {
  const { user } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const pathname = usePathname();
  const [showApply, setShowApply] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [message, setMessage] = useState("");
  const [toast, setToast] = useState("");
  const [reportDetails, setReportDetails] = useState("");
  const [reportError, setReportError] = useState("");
  const [saveError, setSaveError] = useState("");
  const now = useNow();
  const employer = getEmployer(vacancy.employerId);
  const closed =
    vacancy.status === "CLOSED" ||
    (now !== null && new Date(vacancy.closingDate) < now);
  const isSeekerRoute = pathname.startsWith("/seeker/");

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function startApply() {
    if (!user) {
      router.push(
        `/sign-in?next=${encodeURIComponent(`/vacancies/${vacancy.slug}`)}`,
      );
      return;
    }
    setShowApply(true);
  }

  async function submitApplication() {
    try {
      await apply(vacancy.id);
      setShowApply(false);
      setToast("Application submitted.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to apply.");
    }
  }

  async function submitReport() {
    if (!reportReason) return;
    try {
      await reportListing(vacancy.id, reportReason, reportDetails);
      setShowReport(false);
      setReportReason("");
      setReportDetails("");
      setReportError("");
      setToast("Report received. Thank you for helping keep Deexon safe.");
    } catch (error) {
      setReportError(error instanceof Error ? error.message : "Unable to submit this report.");
    }
  }

  async function saveFromDetail() {
    if (!user) {
      router.push(`/sign-in?next=${encodeURIComponent(`/vacancies/${vacancy.slug}`)}`);
      return;
    }
    try {
      await saveVacancy(vacancy.id);
      queryClient.invalidateQueries({ queryKey: ["seeker-jobs"] });
      queryClient.invalidateQueries({ queryKey: ["saved-vacancies"] });
      setSaveError("");
      setToast("Saved vacancies updated.");
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Unable to update saved vacancies.");
    }
  }

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div>
          <p className="font-mono text-xs uppercase tracking-[.18em] text-accent-text">
            {vacancy.category} · {vacancy.location}
          </p>
          <h1 className="mt-3 text-4xl">{vacancy.title}</h1>
          <p className="mt-3 text-secondary">{vacancy.description}</p>
          <Card className="mt-6">
            <h2 className="text-2xl">Accommodation</h2>
            <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <p>Provided: <strong>{vacancy.accommodation.provided ? "Yes" : "No"}</strong></p>
              <p>Sharing: <strong>{vacancy.accommodation.sharing}</strong></p>
              <p>Cost: <strong>{vacancy.accommodation.cost}{vacancy.accommodation.deductionAmount ? ` (₦${vacancy.accommodation.deductionAmount.toLocaleString()})` : ""}</strong></p>
              <p>Distance: <strong>{vacancy.accommodation.distance}{vacancy.accommodation.distanceKm ? ` · ${vacancy.accommodation.distanceKm} km` : ""}</strong></p>
              <p>Meals: <strong>{vacancy.accommodation.meals ? "Included" : "Not included"}</strong></p>
              <p>Utilities: <strong>{vacancy.accommodation.utilities ? "Included" : "Not included"}</strong></p>
              <p>Transport: <strong>{vacancy.accommodation.transport ? "Available" : "Not included"}</strong></p>
            </div>
          </Card>
        </div>
        <aside>
          <Card>
            <h2 className="text-xl">{employer?.name}</h2>
            <p className="mt-2 text-secondary">{employer?.description}</p>
            <p className="mt-3 text-sm">
              {employer?.verificationStatus === "VERIFIED" ? "Verified employer" : "Verification pending"} · Rating {employer?.averageRating || "—"}
            </p>
            <Button className="mt-5 w-full" disabled={closed} onClick={startApply}>
              {closed ? "Applications closed" : "Apply"}
            </Button>
            <Button variant="outline" className="mt-3 w-full" onClick={() => void saveFromDetail()}>
              Save vacancy
            </Button>
            {saveError && <p className="mt-3 text-sm text-danger" role="alert">{saveError}</p>}
            <button className="mt-4 w-full text-sm text-danger underline" onClick={() => setShowReport(true)}>
              Report this listing
            </button>
            <p className="mt-5 text-sm text-secondary">No upfront fees are ever required.</p>
          </Card>
        </aside>
      </div>
      <Modal open={showApply} title="Confirm your application" onClose={() => setShowApply(false)}>
        <p className="text-secondary">This sends your current profile and CV to {employer?.name} for {vacancy.title}.</p>
        <div className="mt-4 rounded-lg bg-surface-sunken p-4 text-sm">
          <p><strong>Profile:</strong> {user?.seekerProfile?.fullName}</p>
          <p className="mt-1"><strong>CV:</strong> {user?.seekerProfile?.documents.find((doc) => doc.type === "CV")?.name ?? "No CV uploaded"}</p>
        </div>
        <Button className="mt-5 w-full" onClick={submitApplication}>Send application</Button>
        {message && (
          <div className="mt-3 rounded-lg border border-danger p-3" role="alert">
            <p className="text-sm text-danger">{message}</p>
            <Link href="/seeker/profile" className="mt-2 inline-block text-sm font-semibold text-accent-text underline">Go to your profile</Link>
          </div>
        )}
      </Modal>
      <Modal open={showReport} title="Report this listing" onClose={() => setShowReport(false)}>
        <Field label="Reason">
          <Select value={reportReason} onChange={(event) => setReportReason(event.target.value)}>
            <option value="">Choose a reason</option>
            <option value="Suspicious request for money">Suspicious request for money</option>
            <option value="Misleading vacancy details">Misleading vacancy details</option>
            <option value="Unsafe accommodation terms">Unsafe accommodation terms</option>
            <option value="Other">Other</option>
          </Select>
        </Field>
        <Textarea
          className="mt-3"
          aria-label="Optional report details"
          placeholder="Optional details"
          value={reportDetails}
          onChange={(event) => setReportDetails(event.target.value)}
        />
        <Button className="mt-5 w-full" onClick={submitReport} disabled={!reportReason}>Submit report</Button>
        {reportError && <p className="mt-3 text-sm text-danger" role="alert">{reportError}</p>}
      </Modal>
      <Toast message={toast} onDismiss={() => setToast("")} className="bottom-20" />
      {isSeekerRoute && <p className="mt-5 text-sm text-muted">Your application will be reviewed by the employer before any next step.</p>}
    </>
  );
}
