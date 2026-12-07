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
} from "@/components/ui";
import { PublicShell } from "@/components/shells";

const colors = [
  { label: "Paper", token: "background", hex: "#ECEAE4" },
  { label: "Surface", token: "surface", hex: "#F7F6F2" },
  { label: "White", token: "white", hex: "#FFFFFF" },
  { label: "Rule", token: "border", hex: "#C9C6BC" },
  { label: "Ink", token: "ink", hex: "#0B0B0D" },
  { label: "Card", token: "card", hex: "#141416" },
  { label: "Gold", token: "accent", hex: "#D4AF37" },
  { label: "Script", token: "script", hex: "#B8921F" },
  { label: "Body grey", token: "text-secondary", hex: "#3A3A3E" },
  { label: "Muted", token: "text-muted", hex: "#5E5E63" },
  { label: "Danger", token: "danger", hex: "#C62828" },
  { label: "Success", token: "success", hex: "#0A7F47" },
];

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
            <p className="label-caps text-accent-text">Design system</p>
            <h1 className="mt-3 text-4xl">Theme and UI</h1>
          </div>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {colors.map((color) => (
            <div key={color.token} className="rounded-xl border border-border p-3">
              <div
                className="h-16 rounded-lg bg-[var(--background)]"
                style={{ background: `var(--${color.token})` }}
              />
              <p className="mt-2 label-caps text-muted">{color.label}</p>
              <p className="mt-1 text-sm text-secondary">{color.hex}</p>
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
          <Field label="Work arrangement">
            <Select defaultValue="hybrid">
              <option value="onsite">On-site</option>
              <option value="hybrid">Hybrid</option>
              <option value="remote">Remote</option>
            </Select>
          </Field>
          <Skeleton className="h-10" />
          <EmptyState title="Empty state" />
          <ErrorState />
        </Card>
        <Card className="mt-8">
          <h2 className="text-2xl">Typography samples</h2>
          <div className="mt-6 grid gap-5">
            <h3 className="text-3xl">Anton display heading</h3>
            <p className="label-caps text-secondary">Inter interface label</p>
            <p className="script-accent text-4xl">Made for what comes next</p>
          </div>
        </Card>
        <Card className="mt-8">
          <h2 className="text-2xl">Status badges</h2>
          <p className="mt-2 text-secondary">Every status is shown below.</p>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {statusGroups.map((group) => (
              <div key={group.label}>
                <h3 className="label-caps text-muted">{group.label}</h3>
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
