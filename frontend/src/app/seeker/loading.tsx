import { Skeleton } from "@/components/ui";

export default function SeekerLoading() {
  return (
    <div className="grid gap-5">
      <Skeleton className="h-36" />
      <Skeleton className="h-60" />
      <Skeleton className="h-60" />
    </div>
  );
}
