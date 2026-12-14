"use client";

import { useEffect, useId } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import type { z } from "zod";

import { Button, Field, Input, Modal, Select, Textarea } from "@/components/ui";
import { interviewSchema } from "@/schemas/employer";
import { nigeriaDate } from "@/schemas/employer-dates";
import { scheduleInterview } from "@/services/employer/applicants";
import type { Interview } from "@/types";

import { getActionErrorMessage } from "./applicant-errors";
import { toDateInput } from "./applicant-labels";

type FormValues = z.infer<typeof interviewSchema>;

type InterviewDialogProps = {
  /** Opens the form when true. */
  open: boolean;
  /** Identifies the application receiving the interview. */
  applicationId: string;
  /** Prefills the form when an interview already exists. */
  interview?: Interview;
  /** Closes the dialog without changing anything. */
  onClose: () => void;
  /** Reports the result after the service call succeeds. */
  onSuccess: (message: string) => void;
};

/** Builds form values from a stored interview, which may use a full timestamp. */
function getDefaults(interview?: Interview): FormValues {
  return {
    date: toDateInput(interview?.date),
    time: interview?.time ?? "10:00",
    mode: interview?.mode ?? "VIDEO",
    notes: interview?.notes ?? "",
  };
}

/** Collects the interview date, time, mode, and notes before saving them. */
export function InterviewDialog({
  open,
  applicationId,
  interview,
  onClose,
  onSuccess,
}: InterviewDialogProps) {
  const formId = useId();
  const form = useForm<FormValues>({
    resolver: zodResolver(interviewSchema),
    defaultValues: getDefaults(interview),
  });
  const scheduleMutation = useMutation({
    mutationFn: (values: FormValues) => scheduleInterview(applicationId, values),
    onSuccess: () => onSuccess(interview ? "Interview rescheduled." : "Interview scheduled."),
  });

  useEffect(() => {
    if (open) {
      form.reset(getDefaults(interview));
    }
  }, [form, interview, open]);

  /** Keeps the dialog open while the interview is already saving. */
  function handleClose() {
    if (scheduleMutation.isPending) {
      return;
    }
    scheduleMutation.reset();
    onClose();
  }

  return (
    <Modal
      open={open}
      title={interview ? "Reschedule interview" : "Schedule interview"}
      onClose={handleClose}
      footer={
        <>
          <Button type="button" variant="outline" onClick={handleClose}>
            CANCEL
          </Button>
          <Button type="submit" form={formId} loading={scheduleMutation.isPending}>
            {interview ? "SAVE CHANGES" : "SCHEDULE"}
          </Button>
        </>
      }
    >
      <form
        id={formId}
        className="grid gap-4"
        onSubmit={form.handleSubmit((values) => scheduleMutation.mutate(values))}
      >
        <Field label="Date" error={form.formState.errors.date?.message}>
          <Input type="date" min={nigeriaDate()} {...form.register("date")} />
        </Field>
        <Field label="Time" error={form.formState.errors.time?.message}>
          <Input type="time" {...form.register("time")} />
        </Field>
        <Field label="How will you meet?" error={form.formState.errors.mode?.message}>
          <Select {...form.register("mode")}>
            <option value="VIDEO">Video call</option>
            <option value="PHONE">Phone call</option>
            <option value="IN_PERSON">In person</option>
          </Select>
        </Field>
        <Field label="Notes for the applicant" optional>
          <Textarea rows={3} {...form.register("notes")} />
        </Field>
        {scheduleMutation.isError && (
          <p role="alert" className="m-0 text-sm text-danger">
            {getActionErrorMessage(scheduleMutation.error, "Could not save this interview.")}
          </p>
        )}
      </form>
    </Modal>
  );
}
