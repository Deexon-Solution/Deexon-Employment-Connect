"use client";

import { useEffect, useId } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import type { z } from "zod";

import { Button, Field, Input, Modal, Textarea } from "@/components/ui";
import { offerSchema } from "@/schemas/employer";
import { nigeriaDate } from "@/schemas/employer-dates";
import { makeOffer } from "@/services/employer/applicants";
import type { Accommodation, Vacancy } from "@/types";

import { getActionErrorMessage } from "./applicant-errors";

type FormValues = z.infer<typeof offerSchema>;

type OfferDialogProps = {
  /** Opens the form when true. */
  open: boolean;
  /** Identifies the application receiving the offer. */
  applicationId: string;
  /** Prefills the role, terms, and accommodation from the job. */
  vacancy?: Vacancy;
  /** Closes the dialog without changing anything. */
  onClose: () => void;
  /** Reports the result after the service call succeeds. */
  onSuccess: (message: string) => void;
};

/** Describes the job's room terms in the offer form without inventing values. */
function getAccommodationTerms(accommodation?: Accommodation) {
  if (!accommodation?.provided) {
    return "No accommodation provided.";
  }
  const room = accommodation.sharing === "shared" ? "Shared room" : "Private room";
  const deduction = accommodation.deductionAmount;
  let cost = "deducted monthly";
  if (accommodation.cost === "free") {
    cost = "free of charge";
  } else if (deduction) {
    cost = `₦${deduction.toLocaleString("en-NG")} deducted monthly`;
  }
  return `${room}, ${cost}.`;
}

/** Builds offer fields from the job so the employer only confirms the terms. */
function getDefaults(vacancy?: Vacancy): FormValues {
  return {
    role: vacancy?.title ?? "",
    salaryTerms: vacancy?.salaryTerms ?? "",
    startDate: "",
    accommodationTerms: getAccommodationTerms(vacancy?.accommodation),
  };
}

/** Collects the agreed role, terms, start date, and accommodation before offering. */
export function OfferDialog({
  open,
  applicationId,
  vacancy,
  onClose,
  onSuccess,
}: OfferDialogProps) {
  const formId = useId();
  const form = useForm<FormValues>({
    resolver: zodResolver(offerSchema),
    defaultValues: getDefaults(vacancy),
  });
  const offerMutation = useMutation({
    mutationFn: (values: FormValues) => makeOffer(applicationId, values),
    onSuccess: () => onSuccess("Offer sent. Waiting for the applicant's answer."),
  });

  useEffect(() => {
    if (open) {
      form.reset(getDefaults(vacancy));
    }
  }, [form, open, vacancy]);

  /** Keeps the dialog open while the offer is already saving. */
  function handleClose() {
    if (offerMutation.isPending) {
      return;
    }
    offerMutation.reset();
    onClose();
  }

  return (
    <Modal
      open={open}
      title="Make an offer"
      onClose={handleClose}
      footer={
        <>
          <Button type="button" variant="outline" onClick={handleClose}>
            CANCEL
          </Button>
          <Button type="submit" form={formId} loading={offerMutation.isPending}>
            SEND OFFER
          </Button>
        </>
      }
    >
      <form
        id={formId}
        className="grid gap-4"
        onSubmit={form.handleSubmit((values) => offerMutation.mutate(values))}
      >
        <Field label="Role" error={form.formState.errors.role?.message}>
          <Input {...form.register("role")} />
        </Field>
        <Field label="Salary terms" error={form.formState.errors.salaryTerms?.message}>
          <Input {...form.register("salaryTerms")} />
        </Field>
        <Field label="Start date" error={form.formState.errors.startDate?.message}>
          <Input type="date" min={nigeriaDate()} {...form.register("startDate")} />
        </Field>
        <Field
          label="Accommodation terms"
          error={form.formState.errors.accommodationTerms?.message}
        >
          <Textarea rows={3} {...form.register("accommodationTerms")} />
        </Field>
        {offerMutation.isError && (
          <p role="alert" className="m-0 text-sm text-danger">
            {getActionErrorMessage(offerMutation.error, "Could not send this offer.")}
          </p>
        )}
      </form>
    </Modal>
  );
}
