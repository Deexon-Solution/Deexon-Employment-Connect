import { Skeleton } from "@/components/ui";

export default function WelcomeLoading() {
  return (
    <div className="grid gap-8" aria-hidden="true">
      <Skeleton className="h-24 w-3/4" />
      <Skeleton className="h-6 w-1/3" />
      <div className="grid gap-4 sm:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <Skeleton key={item} className="h-10" />
        ))}
      </div>
      <Skeleton className="h-72" />
    </div>
  );
}
