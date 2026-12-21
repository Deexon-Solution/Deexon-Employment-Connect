import { Skeleton } from "@/components/ui";

/** Renders skeletons while an admin screen loads. */
export default function AdminLoading() {
  return (
    <div className="grid gap-5">
      <Skeleton className="h-36" />
      <Skeleton className="h-60" />
      <Skeleton className="h-60" />
    </div>
  );
}
