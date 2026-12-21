"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { useAuth } from "@/services/auth";
import { listInterviews } from "@/services/employer/applicants";
import { employerKeys } from "@/services/employer/query-keys";

import { isUpcomingInterview, sortInterviewsByStart } from "./interview-time";

type InterviewTab = "UPCOMING" | "PAST";

/** Loads every interview and splits it into upcoming and past views. */
export function useEmployerInterviews() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<InterviewTab>("UPCOMING");
  const [referenceTime] = useState(() => Date.now());
  const keys = user ? employerKeys.forUser(user.id) : null;
  const query = useQuery({
    queryKey: keys ? keys.interviews : ["employer", "signed-out", "interviews"],
    queryFn: listInterviews,
    enabled: Boolean(user),
  });
  const interviews = useMemo(() => query.data ?? [], [query.data]);
  const upcoming = useMemo(
    () =>
      sortInterviewsByStart(
        interviews.filter((interview) => isUpcomingInterview(interview.application, referenceTime)),
        "ascending",
      ),
    [interviews, referenceTime],
  );
  const past = useMemo(
    () =>
      sortInterviewsByStart(
        interviews.filter(
          (interview) => !isUpcomingInterview(interview.application, referenceTime),
        ),
        "descending",
      ),
    [interviews, referenceTime],
  );

  return {
    user,
    query,
    activeTab,
    counts: { UPCOMING: upcoming.length, PAST: past.length },
    visibleInterviews: activeTab === "UPCOMING" ? upcoming : past,
    onTabChange: (tab: string) => setActiveTab(tab as InterviewTab),
  };
}
