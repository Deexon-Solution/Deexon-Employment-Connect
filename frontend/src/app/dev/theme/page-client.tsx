"use client";
import {
  Button,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  Field,
  Input,
  Select,
  Skeleton,
  StatusBadge,
  ThemeToggle,
} from "@/components/ui";
import { PublicShell } from "@/components/shells";

const statusGroups: Array<{ label: string; statuses: string[] }> = [
  {
    label: "Application",
    statuses: [
      "SUBMITTED",
      "UNDER_REVIEW",
      "SHORTLISTED",
      "INTERVIEW_SCHEDULED",
      "INTERVIEW_COMPLETED",
      "OFFER",
      "PLACEMENT",
      "WITHDRAWN",
      "REJECTED",
      "OFFER_DECLINED",
    ],
  },
  {
    label: "Vacancy",
    statuses: [
      "DRAFT",
      "PENDING_MODERATION",
      "CHANGES_REQUESTED",
      "APPROVED",
      "REJECTED",
      "CLOSED",
      "OPEN",
    ],
  },
  {
    label: "Employer verification",
    statuses: [
      "NOT_SUBMITTED",
      "PENDING",
      "MORE_INFO_NEEDED",
      "APPROVED",
      "REJECTED",
      "SUSPENDED",
      "VERIFIED",
    ],
  },
  { label: "Review", statuses: ["VISIBLE", "REPORTED", "HIDDEN", "REMOVED"] },
];

export default function ThemePage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[.18em] text-accent-text">
              Design system
            </p>
            <h1 className="mt-3 text-4xl">Theme and UI</h1>
          </div>
          <ThemeToggle />
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            "background",
            "surface",
            "surface-raised",
            "surface-sunken",
            "accent",
            "success",
            "warning",
            "danger",
            "info",
            "border",
          ].map((token) => (
            <div key={token} className="rounded-xl border border-border p-3">
              <div
                className="h-16 rounded-lg bg-[var(--background)]"
                style={{ background: `var(--${token})` }}
              />
              <p className="mt-2 font-mono text-xs uppercase tracking-[.18em] text-muted">
                {token}
              </p>
            </div>
          ))}
        </div>
        <Card className="mt-8 grid gap-5">
          <div className="flex flex-wrap gap-3">
            <Button>Primary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
            <Chip>Accommodation</Chip>
            <StatusBadge status="pending_review" tone="warning" />
          </div>
          <Field label="Example field" hint="Interface text uses Inter.">
            <Input placeholder="Type here" />
          </Field>
          <Select defaultValue="system">
            <option value="system">System</option>
            <option value="light">Light</option>
          </Select>
          <Skeleton className="h-10" />
          <EmptyState title="Empty state" />
          <ErrorState />
        </Card>
        <Card className="mt-8">
          <h2 className="text-2xl">Status badges</h2>
          <p className="mt-2 text-secondary">
            Every status is shown below. Use the theme toggle above to check each one in light and
            dark mode.
          </p>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {statusGroups.map((group) => (
              <div key={group.label}>
                <h3 className="font-mono text-xs uppercase tracking-[.18em] text-muted">
                  {group.label}
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {group.statuses.map((status) => (
                    <StatusBadge key={status} status={status} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </PublicShell>
  );
}
