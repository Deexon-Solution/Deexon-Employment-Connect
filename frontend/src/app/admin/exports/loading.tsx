import { Skeleton } from "@/components/ui";

/** Renders skeletons while the exports screen loads. */
export default function ExportsLoading() {
  return (
    <div className="grid gap-5">
      <Skeleton className="h-24" />
      <Skeleton className="h-40" />
    </div>
  );
}
