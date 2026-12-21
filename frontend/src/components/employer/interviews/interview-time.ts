import type { EmployerInterview } from "@/types";

const LAGOS_OFFSET = "+01:00";

/** Builds a sortable instant from the stored interview day and time. */
export function getInterviewInstant(application: EmployerInterview["application"]) {
  const interview = application.interview;
  if (!interview) {
    return 0;
  }
  return Date.parse(`${interview.date.slice(0, 10)}T${interview.time}:00${LAGOS_OFFSET}`);
}

/** Treats an interview as upcoming only while it is still scheduled and in the future. */
export function isUpcomingInterview(
  application: EmployerInterview["application"],
  referenceTime: number,
) {
  return (
    application.status === "INTERVIEW_SCHEDULED" &&
    getInterviewInstant(application) >= referenceTime
  );
}

/** Sorts interviews by their start time in either direction. */
export function sortInterviewsByStart(
  interviews: EmployerInterview[],
  direction: "ascending" | "descending",
) {
  return [...interviews].sort((first, second) => {
    const difference =
      getInterviewInstant(first.application) - getInterviewInstant(second.application);
    return direction === "ascending" ? difference : -difference;
  });
}

/** Labels the interview itself rather than a later offer or placement status. */
export function getInterviewStatus(application: EmployerInterview["application"]) {
  return application.status === "INTERVIEW_SCHEDULED"
    ? "INTERVIEW_SCHEDULED"
    : "INTERVIEW_COMPLETED";
}
