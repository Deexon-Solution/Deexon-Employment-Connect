import { Skeleton } from "@/components/ui";

/** Renders skeletons while the job moderation queue loads. */
export default function JobsLoading() {
  return (
    <div className="grid gap-5">
      <Skeleton className="h-24" />
      <Skeleton className="h-16" />
      <Skeleton className="h-16" />
      <Skeleton className="h-16" />
    </div>
  );
}
