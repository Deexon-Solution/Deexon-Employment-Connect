import { PublicShell } from "@/components/shells";
import { NotFoundState } from "@/components/ui";

export default function NotFound() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <NotFoundState
          code="404"
          title="PAGE NOT FOUND"
          message="The link may be wrong or the page may have moved."
          href="/"
          actionLabel="GO HOME"
        />
      </div>
    </PublicShell>
  );
}
