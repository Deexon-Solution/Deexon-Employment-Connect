import { ButtonLink } from "./button";

export function NotFoundState({
  title,
  message,
  href,
  actionLabel,
}: {
  title: string;
  message: string;
  href: string;
  actionLabel: string;
}) {
  return (
    <div className="grid justify-items-center gap-3 rounded-xl border border-dashed border-border p-8 text-center">
      <p className="font-display text-xl font-extrabold">{title}</p>
      <p className="text-secondary">{message}</p>
      <ButtonLink href={href} variant="outline">
        {actionLabel}
      </ButtonLink>
    </div>
  );
}
