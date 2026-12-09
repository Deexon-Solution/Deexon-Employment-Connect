import { Skeleton } from "@/components/ui";

export default function DashboardLoading() {
  return (
    <div className="grid gap-8">
      <Skeleton className="h-24" />
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <Skeleton className="h-64" />
        <Skeleton className="h-48" />
      </div>
      <Skeleton className="h-56" />
      <Skeleton className="h-72" />
    </div>
  );
}
