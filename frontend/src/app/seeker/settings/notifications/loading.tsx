import { Skeleton } from "@/components/ui";

export default function NotificationSettingsLoading() {
  return (
    <div className="grid gap-8" aria-hidden="true">
      <Skeleton className="h-16 w-80" />
      <Skeleton className="h-96 max-w-2xl" />
    </div>
  );
}
