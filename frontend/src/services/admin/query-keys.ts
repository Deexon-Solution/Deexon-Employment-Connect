import type { QueryClient } from "@tanstack/react-query";

/** Collects every admin query key so lists and counts share one source of truth. */
export const adminKeys = {
  /** Root key for all admin queries. */
  all: ["admin"] as const,
  /** Dashboard counts key. */
  dashboard: ["admin", "dashboard"] as const,
  /** Employer verification list key for one status. */
  employers: (status: string) => ["admin", "employers", status] as const,
  /** Employer detail key for one employer. */
  employerDetail: (employerId: string) => ["admin", "employers", employerId, "detail"] as const,
  /** Job moderation queue key. */
  jobs: ["admin", "jobs"] as const,
  /** Job detail key for one job. */
  jobDetail: (jobId: string) => ["admin", "jobs", jobId, "detail"] as const,
  /** Review reports list key for one status. */
  reviewReports: (status: string) => ["admin", "reports", "reviews", status] as const,
  /** Listing reports list key for one status. */
  listingReports: (status: string) => ["admin", "reports", "listings", status] as const,
  /** Users list key for one search text. */
  users: (search: string) => ["admin", "users", search] as const,
};

/** Invalidates the dashboard and each supplied query prefix after an admin mutation. */
export async function invalidateAdmin(
  queryClient: QueryClient,
  prefixes: readonly (readonly string[])[],
) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: adminKeys.dashboard }),
    ...prefixes.map((prefix) => queryClient.invalidateQueries({ queryKey: [...prefix] })),
  ]);
}
