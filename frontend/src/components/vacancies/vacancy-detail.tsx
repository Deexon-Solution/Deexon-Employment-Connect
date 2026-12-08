"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { Toast } from "@/components/ui";
import { useNow } from "@/hooks/use-now";
import { useAuth } from "@/services/auth";
import { apply, getEmployer, reportListing, saveVacancy } from "@/services/seeker";
import type { Vacancy } from "@/types";
import { ApplyDialog } from "@/components/vacancies/apply-dialog";
import { ReportDialog } from "@/components/vacancies/report-dialog";
import { VacancyEmployerCard } from "@/components/vacancies/vacancy-employer-card";
import { VacancyOverview } from "@/components/vacancies/vacancy-overview";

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
    vacancy.status === "CLOSED" || (now !== null && new Date(vacancy.closingDate) < now);
  const isSeekerRoute = pathname.startsWith("/seeker/");
  const profileName = user?.seekerProfile?.fullName;
  const cvName =
    user?.seekerProfile?.documents.find((document) => document.type === "CV")?.name ??
    "No CV uploaded";

  useEffect(() => {
    if (!toast) {
      return;
    }
    const timer = window.setTimeout(() => setToast(""), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function startApply() {
    if (!user) {
      router.push(`/sign-in?next=${encodeURIComponent(`/vacancies/${vacancy.slug}`)}`);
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
    if (!reportReason) {
      return;
    }
    try {
      await reportListing(vacancy.id, reportReason, reportDetails);
      setShowReport(false);
      setReportReason("");
      setReportDetails("");
      setReportError("");
      setToast("Report received. Thank you for helping keep DX Connect safe.");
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
        <VacancyOverview vacancy={vacancy} />
        <VacancyEmployerCard
          employer={employer}
          closed={closed}
          saveError={saveError}
          onApply={startApply}
          onSave={() => void saveFromDetail()}
          onReport={() => setShowReport(true)}
        />
      </div>
      <ApplyDialog
        open={showApply}
        vacancyTitle={vacancy.title}
        employerName={employer?.name}
        profileName={profileName}
        cvName={cvName}
        message={message}
        onClose={() => setShowApply(false)}
        onSubmit={() => void submitApplication()}
      />
      <ReportDialog
        open={showReport}
        reason={reportReason}
        details={reportDetails}
        error={reportError}
        onClose={() => setShowReport(false)}
        onReasonChange={setReportReason}
        onDetailsChange={setReportDetails}
        onSubmit={() => void submitReport()}
      />
      <Toast message={toast} onDismiss={() => setToast("")} className="bottom-20" />
      {isSeekerRoute && (
        <p className="mt-5 text-sm text-muted">
          Your application will be reviewed by the employer before any next step.
        </p>
      )}
    </>
  );
}
