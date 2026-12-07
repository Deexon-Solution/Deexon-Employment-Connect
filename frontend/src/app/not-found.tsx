import { PublicShell } from "@/components/shells";
import { ButtonLink } from "@/components/ui";

export default function NotFound() {
  return (
    <PublicShell>
      <div className="mx-auto grid min-h-[60vh] max-w-2xl place-items-center px-4 py-16 sm:px-6">
        <div className="text-center">
          <p className="font-mono text-xs uppercase tracking-[.18em] text-accent-text">404</p>
          <h1 className="mt-3 text-4xl">Page not found</h1>
          <p className="mt-3 text-secondary">
            The page or listing may have moved or is no longer available.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/vacancies">Browse vacancies</ButtonLink>
            <ButtonLink href="/" variant="outline">
              Go home
            </ButtonLink>
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
