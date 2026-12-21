"use client";

import { Star } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { z } from "zod";

import { Button, Field, Textarea } from "@/components/ui";
import { cn } from "@/components/ui/cn";
import { workerReviewSchema } from "@/schemas/employer";
import { employerKeys } from "@/services/employer/query-keys";
import { createWorkerReview } from "@/services/employer/reviews";

type FormValues = z.infer<typeof workerReviewSchema>;

const RATING_VALUES = [1, 2, 3, 4, 5];
const COMMENT_MAX_LENGTH = 1000;
const PERFORMANCE_MAX_LENGTH = 600;

type RatingFieldProps = {
  /** Supplies the rating currently chosen in the form. */
  rating: number;
  /** Names the radio group for form submission. */
  name: string;
  /** Reports a chosen rating to the form. */
  onChange: (value: number) => void;
  /** Reports that the field lost focus. */
  onBlur: () => void;
  /** Shows the validation message for the rating. */
  error?: string;
};

/** Renders the five rating boxes as accessible radio buttons. */
function RatingField({ rating, name, onChange, onBlur, error }: RatingFieldProps) {
  return (
    <Field label="Rating" error={error}>
      <div className="flex gap-2">
        {RATING_VALUES.map((value) => (
          <label key={value} className="relative">
            <input
              type="radio"
              value={value}
              checked={rating === value}
              onChange={() => onChange(value)}
              onBlur={onBlur}
              name={name}
              className="peer sr-only"
            />
            <Star
              aria-hidden="true"
              className={cn(
                "size-10 cursor-pointer rounded-full p-1.5 transition-transform duration-200",
                "hover:scale-110 peer-checked:scale-110",
                value <= rating ? "fill-accent text-accent" : "fill-transparent text-border",
                "peer-focus-visible:outline-2 peer-focus-visible:outline-focus-ring",
                "peer-focus-visible:outline-offset-2",
              )}
            />
            <span className="sr-only">
              {value} of {RATING_VALUES.length}
            </span>
          </label>
        ))}
      </div>
    </Field>
  );
}

type WorkerReviewFormProps = {
  /** Identifies the confirmed placement being reviewed. */
  placementId: string;
  /** Refreshes the page after the review is stored. */
  onSuccess: () => void;
};

/** Collects a rating, comment and performance note for one placement. */
export function WorkerReviewForm({ placementId, onSuccess }: WorkerReviewFormProps) {
  const queryClient = useQueryClient();
  const form = useForm<FormValues>({
    resolver: zodResolver(workerReviewSchema),
    defaultValues: { rating: 0, comment: "", performance: "" },
  });
  const rating = useWatch({ control: form.control, name: "rating" }) ?? 0;
  const mutation = useMutation({
    mutationFn: (values: FormValues) => createWorkerReview({ placementId, ...values }),
    onSuccess: async () => {
      form.reset({ rating: 0, comment: "", performance: "" });
      await queryClient.invalidateQueries({ queryKey: employerKeys.all });
      onSuccess();
    },
  });

  return (
    <form className="grid gap-5" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
      <Controller
        control={form.control}
        name="rating"
        render={({ field }) => (
          <RatingField
            rating={rating}
            name={field.name}
            onChange={field.onChange}
            onBlur={field.onBlur}
            error={form.formState.errors.rating?.message}
          />
        )}
      />
      <Field label="Comment" error={form.formState.errors.comment?.message}>
        <Textarea
          showCount
          maxLength={COMMENT_MAX_LENGTH}
          placeholder="What stood out about this worker?"
          {...form.register("comment")}
        />
      </Field>
      <Field label="Skills and job performance" error={form.formState.errors.performance?.message}>
        <Textarea
          rows={3}
          showCount
          maxLength={PERFORMANCE_MAX_LENGTH}
          placeholder="Describe the skills or performance you saw."
          {...form.register("performance")}
        />
      </Field>
      {mutation.isError && (
        <p role="alert" className="text-sm text-danger">
          {mutation.error instanceof Error ? mutation.error.message : "Unable to save review."}
        </p>
      )}
      <div className="flex justify-end">
        <Button type="submit" loading={mutation.isPending}>
          SUBMIT REVIEW
        </Button>
      </div>
    </form>
  );
}
