type EmptyMessage = {
  /** Names the empty result for this status tab. */
  title: string;
  /** Explains how a job reaches this status. */
  message: string;
};

const EMPTY_MESSAGES: Record<string, EmptyMessage> = {
  all: { title: "No jobs yet", message: "Post your first job: it takes about five minutes." },
  draft: { title: "No drafts", message: "Drafts you save will appear here." },
  pending_review: {
    title: "Nothing in review",
    message: "Jobs you submit for review will appear here.",
  },
  changes_requested: {
    title: "No changes requested",
    message: "Jobs the admin sends back will appear here.",
  },
  live: { title: "No live jobs", message: "Approved jobs will appear here." },
  closed: { title: "No closed jobs", message: "Jobs you close will appear here." },
};

/** Returns the empty-state wording for the active status tab. */
export function getEmptyMessage(tabId: string): EmptyMessage {
  return EMPTY_MESSAGES[tabId] ?? EMPTY_MESSAGES.all;
}
