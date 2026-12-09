import { Skeleton } from "@/components/ui";

export default function NotificationsLoading() {
  return (
    <div className="grid gap-8" aria-hidden="true">
      <Skeleton className="h-16 w-72" />
      <div className="grid gap-6">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-16 w-full" />
      </div>
    </div>
  );
}
