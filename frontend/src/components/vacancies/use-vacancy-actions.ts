"use client";

import { useState } from "react";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { useNow } from "@/hooks/use-now";
import { useAuth } from "@/services/auth";
import { apply, listApplications, reportListing, saveVacancy } from "@/services/seeker";
import type { Application, Vacancy } from "@/types";

export function useVacancyActions(vacancy: Vacancy, nextPath: string) {
  const { user } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const now = useNow();
  const [appliedVacancyId, setAppliedVacancyId] = useState("");
  const [showApply, setShowApply] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reportDetails, setReportDetails] = useState("");
  const [applyMessage, setApplyMessage] = useState("");
  const [reportError, setReportError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [toast, setToast] = useState("");
  const [isSaved, setIsSaved] = useState(Boolean(user) && Boolean(vacancy.saved));
  const applicationsKey = ["seeker-applications", user?.id ?? "signed-out"];
  const applicationsQuery = useQuery({
    queryKey: applicationsKey,
    queryFn: listApplications,
    enabled: Boolean(user),
  });
  const applied =
    appliedVacancyId === vacancy.id ||
    Boolean(applicationsQuery.data?.some((application) => application.vacancyId === vacancy.id));
  const closeTime = new Date(vacancy.closingDate).getTime();
  const closed =
    vacancy.status === "CLOSED" ||
    (now !== null && Number.isFinite(closeTime) && closeTime < now.getTime());

  function redirectToSignIn() {
    router.push(`/sign-in?next=${encodeURIComponent(nextPath)}`);
  }

  function startApply() {
    if (closed || vacancy.ownVacancy || applied || applicationsQuery.isLoading) {
      return;
    }
    if (!user) {
      redirectToSignIn();
      return;
    }
    setShowApply(true);
  }

  async function submitApplication() {
    try {
      const application = await apply(vacancy.id);
      setShowApply(false);
      setApplyMessage("");
      setAppliedVacancyId(vacancy.id);
      queryClient.setQueryData<Application[]>(applicationsKey, (applications = []) => [
        application,
        ...applications.filter((item) => item.id !== application.id),
      ]);
      queryClient.invalidateQueries({ queryKey: ["seeker-jobs"] });
      queryClient.invalidateQueries({ queryKey: ["seeker-dashboard-matches"] });
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      setToast("Application submitted.");
    } catch (error) {
      setApplyMessage(error instanceof Error ? error.message : "Unable to apply.");
    }
  }

  async function save() {
    if (!user) {
      redirectToSignIn();
      return;
    }
    const desired = !isSaved;
    setIsSaved(desired);
    setSaveError("");
    try {
      await saveVacancy(vacancy.id);
      queryClient.invalidateQueries({ queryKey: ["seeker-jobs"] });
      queryClient.invalidateQueries({ queryKey: ["seeker-dashboard-matches"] });
      queryClient.invalidateQueries({ queryKey: ["saved-vacancies"] });
      setToast("Saved vacancies updated.");
    } catch (error) {
      setIsSaved(!desired);
      setSaveError(error instanceof Error ? error.message : "Unable to update saved vacancies.");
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

  return {
    applied,
    closed,
    now,
    isSaved,
    isCheckingApplication: Boolean(user && applicationsQuery.isLoading),
    showApply,
    showReport,
    reportReason,
    reportDetails,
    applyMessage,
    reportError,
    saveError,
    setSaveError,
    toast,
    setToast,
    setShowApply,
    setShowReport,
    setReportReason,
    setReportDetails,
    startApply,
    submitApplication,
    save,
    submitReport,
  };
}
