import { Skeleton } from "@/components/ui";

export default function OffersLoading() {
  return (
    <div className="grid gap-8">
      <Skeleton className="h-24" />
      <Skeleton className="h-64" />
      <Skeleton className="h-64" />
    </div>
  );
}
