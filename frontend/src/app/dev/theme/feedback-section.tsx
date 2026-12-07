"use client";

import { useState } from "react";

import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  Note,
  NotFoundState,
  SectionLabel,
  Skeleton,
  Toast,
} from "@/components/ui";

/** Use to preview confirmation, recovery, empty, missing, and loading feedback. */
export function FeedbackSection() {
  const [toastTone, setToastTone] = useState<"status" | "error" | null>(null);

  return (
    <section className="grid gap-5">
      <SectionLabel index="07" label="Feedback" />
      <div className="grid gap-4">
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => setToastTone("status")}>
            Show success toast
          </Button>
          <Button variant="danger" onClick={() => setToastTone("error")}>
            Show error toast
          </Button>
        </div>
        {toastTone && (
          <Toast
            message={
              toastTone === "status"
                ? "Your application was sent to Lagos Works Ltd."
                : "We could not load your saved roles."
            }
            tone={toastTone}
            onDismiss={() => setToastTone(null)}
          />
        )}
        <Note>Never pay to apply. Verified employers share the terms before you apply.</Note>
        <EmptyState
          title="No saved roles yet"
          message="Save a role to keep it close while you compare opportunities."
          action={
            <Button variant="outline" onClick={() => setToastTone("status")}>
              Browse vacancies
            </Button>
          }
        />
        <ErrorState
          message="We could not load current vacancies."
          onRetry={() => setToastTone("error")}
        />
        <NotFoundState
          code="404"
          title="Role not found"
          message="This role may have closed. Browse current opportunities in Nigeria."
          href="/vacancies"
          actionLabel="Browse vacancies"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <p className="label-caps text-muted">Light skeleton</p>
            <Skeleton className="h-16" />
          </div>
          <Card tone="dark" className="grid gap-2">
            <p className="label-caps text-on-dark-muted">Dark skeleton</p>
            <Skeleton tone="dark" className="h-16" />
          </Card>
        </div>
      </div>
    </section>
  );
}
