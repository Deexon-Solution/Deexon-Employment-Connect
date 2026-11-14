"use client";

import Link from "next/link";
import { Bookmark, CheckCircle2, MapPin, ShieldCheck } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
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
  const { user } = useAuth();
  const [now] = useState(Date.now);
  const employer = getEmployer(vacancy.employerId);
  const closed =
    vacancy.status === "CLOSED" ||
    new Date(vacancy.closingDate).getTime() < now;
  const days = Math.ceil(
    (new Date(vacancy.closingDate).getTime() - now) / 86400000,
  );

  async function save() {
    if (!user) {
      router.push(
        `/sign-in?next=${encodeURIComponent(`/vacancies/${vacancy.slug}`)}`,
      );
      return;
    }
    await saveVacancy(vacancy.id);
    router.refresh();
  }

  return (
    <Card className="relative flex h-full flex-col">
      <div className="absolute right-4 top-4">
        <StatusBadge
          status={closed ? "CLOSED" : "OPEN"}
          tone={closed ? "danger" : "success"}
        />
      </div>
      <p className="pr-20 font-mono text-[11px] uppercase tracking-[.18em] text-muted">
        {vacancy.category} · {new Date(vacancy.postedDate).toLocaleDateString()}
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
        <MapPin className="size-4" />
        {vacancy.location} · {vacancy.jobType}
      </p>
      <p className="mt-3 text-sm text-secondary">{vacancy.salaryTerms}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {vacancy.skills.map((skill) => (
          <Chip key={skill}>{skill}</Chip>
        ))}
      </div>
      <p className="mt-4 font-mono text-[11px] uppercase tracking-[.15em] text-accent-text">
        {vacancy.accommodation.provided
          ? `${vacancy.accommodation.sharing} · ${vacancy.accommodation.cost} · ${vacancy.accommodation.distance}`
          : "Accommodation not provided"}
      </p>
      {user?.seekerProfile?.needsAccommodation && vacancy.accommodation.provided && (
        <p className="mt-2 flex items-center gap-2 text-sm text-success">
          <CheckCircle2 className="size-4" />
          Fits your accommodation needs
        </p>
      )}
      <p className="mt-2 text-sm text-muted">
        {closed ? "Closed" : days <= 3 ? "Closing soon" : `Closes in ${days} days`}
      </p>
      <div className="mt-auto flex gap-2 pt-5">
        <Button
          className="flex-1"
          disabled={closed}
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
            className={`size-5 ${getSavedIds().has(vacancy.id) ? "fill-accent text-accent" : ""}`}
          />
        </button>
      </div>
      {reasons.length > 0 && (
        <p className="mt-3 text-sm text-secondary">
          Why this matches: {reasons.join(" · ")}
        </p>
      )}
    </Card>
  );
}

export function VacancyList({
  vacancies,
  reasons,
}: {
  vacancies: Vacancy[];
  reasons?: Record<string, string[]>;
}) {
  const router = useRouter();
  if (!vacancies.length) {
    return (
      <EmptyState
        title="No vacancies match your filters"
        action={
          <Button variant="outline" onClick={() => router.push("/vacancies")}>
            Clear filters
          </Button>
        }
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
  const pathname = usePathname();
  const [showApply, setShowApply] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [message, setMessage] = useState("");
  const [toast, setToast] = useState("");
  const employer = getEmployer(vacancy.employerId);
  const closed =
    vacancy.status === "CLOSED" || new Date(vacancy.closingDate) < new Date();
  const isSeekerRoute = pathname.startsWith("/seeker/");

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
    await reportListing(vacancy.id, reportReason);
    setShowReport(false);
    setReportReason("");
    setToast("Report received. Thank you for helping keep Deexon safe.");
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
            <Button variant="outline" className="mt-3 w-full" onClick={async () => { if (!user) { router.push(`/sign-in?next=${encodeURIComponent(`/vacancies/${vacancy.slug}`)}`); return; } await saveVacancy(vacancy.id); setToast("Saved vacancies updated."); }}>
              Save vacancy
            </Button>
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
        {message && <p className="mt-3 text-sm text-danger" role="alert">{message}</p>}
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
        <Textarea className="mt-3" placeholder="Optional details" />
        <Button className="mt-5 w-full" onClick={submitReport} disabled={!reportReason}>Submit report</Button>
      </Modal>
      <Toast message={toast} />
      {isSeekerRoute && <p className="mt-5 text-sm text-muted">Your application will be reviewed by the employer before any next step.</p>}
    </>
  );
}
