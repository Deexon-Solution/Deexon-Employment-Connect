import { Skeleton } from "@/components/ui";

export default function ProfileLoading() {
  return (
    <div aria-hidden="true">
      <Skeleton className="h-16 w-64" />
      <div className="mt-8 grid gap-6 min-[960px]:grid-cols-[280px_minmax(0,1fr)]">
        <div className="grid content-start gap-3">
          <Skeleton className="size-[72px] rounded-full" />
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-[6px] w-full" />
          <Skeleton className="h-4 w-32" />
        </div>
        <div className="grid gap-5">
          <Skeleton className="h-64" />
          <Skeleton className="h-80" />
          <Skeleton className="h-48" />
          <Skeleton className="h-56" />
        </div>
      </div>
    </div>
  );
}
