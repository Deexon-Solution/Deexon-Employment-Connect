"use client";

import { Star } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

import { Button, Field, Textarea } from "@/components/ui";
import { cn } from "@/components/ui/cn";
import { reviewSchema } from "@/schemas/seeker";
import { createReview } from "@/services/seeker";
import type { ReviewablePlacement } from "@/services/seeker";

type FormValues = z.infer<typeof reviewSchema>;

export function ReviewSubmissionForm({
  placement,
  onSuccess,
}: {
  placement: ReviewablePlacement;
  onSuccess: () => void;
}) {
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: 0, comment: "" },
  });
  const rating = useWatch({ control, name: "rating" }) ?? 0;
  const mutation = useMutation({
    mutationFn: (values: FormValues) =>
      createReview({
        placementId: placement.id,
        employerId: placement.employerId,
        rating: values.rating,
        comment: values.comment,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviewable-placements"] });
      queryClient.invalidateQueries({ queryKey: ["my-reviews"] });
      reset({ rating: 0, comment: "" });
      onSuccess();
    },
  });

  return (
    <form className="grid gap-5" onSubmit={handleSubmit((values) => mutation.mutate(values))}>
      <div>
        <p className="text-sm font-semibold">{placement.vacancyTitle}</p>
        <p className="text-sm text-secondary">{placement.employerName}</p>
      </div>
      <Field label="Rating" error={errors.rating?.message}>
        <Controller
          control={control}
          name="rating"
          render={({ field }) => (
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((value) => (
                <label key={value} className="relative">
                  <input
                    type="radio"
                    value={value}
                    checked={field.value === value}
                    onChange={() => field.onChange(value)}
                    onBlur={field.onBlur}
                    name={field.name}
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
                  <span className="sr-only">{value} of 5</span>
                </label>
              ))}
            </div>
          )}
        />
      </Field>
      <Field label="Comment" error={errors.comment?.message}>
        <Textarea
          showCount
          maxLength={1000}
          placeholder="What stood out about this placement?"
          {...register("comment")}
        />
      </Field>
      {mutation.isError && (
        <p className="text-sm text-danger" role="alert">
          {mutation.error instanceof Error ? mutation.error.message : "Unable to submit review."}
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
