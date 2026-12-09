"use client";

import { Button, Card } from "@/components/ui";
import { formatDate } from "@/lib/format";
import type { Application } from "@/types";

function escapeCalendarText(value: string) {
  return value
    .replaceAll("\\", "\\\\")
    .replaceAll(";", "\\;")
    .replaceAll(",", "\\,")
    .replace(/\r?\n/g, "\\n");
}

export function InterviewCard({ application }: { application: Application }) {
  const interview = application.interview;
  if (!interview) {
    return null;
  }
  const interviewDetails = interview;

  const modeLabels = {
    VIDEO: "Video call",
    PHONE: "Phone call",
    IN_PERSON: "In person",
  };

  function addToCalendar() {
    const vacancy = application.vacancy;
    const timestamp = new Date().toISOString().replaceAll("-", "").replaceAll(":", "");
    const start = `${interviewDetails.date.replaceAll("-", "")}T${interviewDetails.time.replace(":", "")}00`;
    const summary = `${modeLabels[interviewDetails.mode]}: ${vacancy?.title ?? "Interview"}`;
    const description = escapeCalendarText(interviewDetails.notes);
    const contents = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//DX Connect//Interview//EN",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:${Date.now()}@dxconnect`,
      `DTSTAMP:${timestamp.slice(0, 15)}Z`,
      `DTSTART:${start}`,
      "DURATION:PT1H",
      `SUMMARY:${escapeCalendarText(summary)}`,
      `DESCRIPTION:${description}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([`${contents}\r\n`], { type: "text/calendar" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "dx-connect-interview.ics";
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  return (
    <Card className="border-t-[3px] border-t-ink bg-surface">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-body label-caps text-[11px] font-bold tracking-[.14em]">INTERVIEW</h2>
          <p className="mt-3 text-sm font-semibold">
            <time dateTime={`${interview.date}T${interview.time}`}>
              {formatDate(interviewDetails.date)} · {interviewDetails.time}
            </time>
            {" · "}
            {modeLabels[interviewDetails.mode]}
          </p>
          <p className="mt-2 text-sm text-secondary">{interviewDetails.notes}</p>
        </div>
        <Button type="button" variant="ghost" onClick={addToCalendar}>
          Add to calendar
        </Button>
      </div>
    </Card>
  );
}
