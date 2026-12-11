import { Skeleton } from "@/components/ui";

type EmployerLoadingProps = {
  /** Announces which part of the workspace is loading. */
  label: string;
};

/** Keeps the shell in place without disclosing private content while it loads. */
export function EmployerLoading({ label }: EmployerLoadingProps) {
  return (
    <div role="status" className="grid gap-6">
      <span className="sr-only">{label}</span>
      <Skeleton className="h-16 w-56 max-w-full" />
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-24 w-full" />
    </div>
  );
}
