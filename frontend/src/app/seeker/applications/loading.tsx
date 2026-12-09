import { Skeleton } from "@/components/ui";

export default function ApplicationsLoading() {
  return (
    <div className="grid gap-6">
      <Skeleton className="h-24" />
      <Skeleton className="h-12" />
      <Skeleton className="h-96" />
    </div>
  );
}
