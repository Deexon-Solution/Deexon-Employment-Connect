/** A flattened interview view shared by the employer's list and detail responses. */
export type InterviewSummary = {
  id: string;
  applicationId: string;
  date: string;
  time: string;
  mode: string;
  notes: string;
  status: string;
};

/** Serializes an interview row into the API summary shape. */
export function serializeInterview(interview: {
  id: string;
  applicationId: string;
  scheduledAt: Date;
  mode: string;
  notes: string | null;
  status: string;
}): InterviewSummary {
  return {
    id: interview.id,
    applicationId: interview.applicationId,
    date: interview.scheduledAt.toISOString(),
    time: interview.scheduledAt.toISOString().slice(11, 16),
    mode: interview.mode,
    notes: interview.notes ?? "",
    status: interview.status,
  };
}
