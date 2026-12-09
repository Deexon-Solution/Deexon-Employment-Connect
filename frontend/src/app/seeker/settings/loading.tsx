import { Skeleton } from "@/components/ui";

export default function SettingsLoading() {
  return (
    <div className="grid gap-8" aria-hidden="true">
      <Skeleton className="h-16 w-56" />
      <div className="grid max-w-3xl gap-5">
        <Skeleton className="h-48" />
        <Skeleton className="h-48" />
        <Skeleton className="h-40" />
        <Skeleton className="h-40" />
      </div>
    </div>
  );
}
