import { Skeleton } from "@/components/ui";

/** Renders skeletons while the users list loads. */
export default function UsersLoading() {
  return (
    <div className="grid gap-5">
      <Skeleton className="h-24" />
      <Skeleton className="h-16" />
      <Skeleton className="h-16" />
      <Skeleton className="h-16" />
    </div>
  );
}
