import { Skeleton } from "@/components/ui";

export default function ReviewsLoading() {
  return (
    <div className="grid gap-8" aria-hidden="true">
      <Skeleton className="h-16 w-56" />
      <Skeleton className="h-10 w-64" />
      <div className="grid gap-4">
        <Skeleton className="h-40" />
        <Skeleton className="h-40" />
      </div>
    </div>
  );
}
