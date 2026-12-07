"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

import { Button, Card, EmptyState, Field, Select, Textarea } from "@/components/ui";
import { reviewSchema } from "@/schemas/seeker";
import { createReview } from "@/services/seeker";

const formSchema = reviewSchema.extend({ placementId: z.string().min(1, "Select a placement.") });
type FormValues = z.infer<typeof formSchema>;

type ReviewablePlacement = {
  id: string;
  employerId: string;
  vacancyTitle: string;
  employerName: string;
};

export function ReviewSubmissionForm({
  placements,
  onSuccess,
}: {
  placements: ReviewablePlacement[];
  onSuccess: () => void;
}) {
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { placementId: "", rating: 5, comment: "" },
  });
  const mutation = useMutation({
    mutationFn: (values: FormValues) => {
      const placement = placements.find((item) => item.id === values.placementId);
      if (!placement) {
        throw new Error("Select a placement to review.");
      }
      return createReview({
        placementId: placement.id,
        employerId: placement.employerId,
        rating: values.rating,
        comment: values.comment,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviewable-placements"] });
      queryClient.invalidateQueries({ queryKey: ["my-reviews"] });
      reset({ placementId: "", rating: 5, comment: "" });
      onSuccess();
    },
  });

  return (
    <Card className="mt-8 max-w-2xl">
      <h2 className="text-xl">Review a confirmed placement</h2>
      <p className="mt-2 text-secondary">
        Reviews are available only after both sides confirm placement.
      </p>
      {placements.length ? (
        <form
          className="mt-5 grid gap-4"
          onSubmit={handleSubmit((values) => mutation.mutate(values))}
        >
          <Field label="Placement" error={errors.placementId?.message}>
            <Select {...register("placementId")}>
              <option value="">Select a confirmed placement</option>
              {placements.map((placement) => (
                <option key={placement.id} value={placement.id}>
                  {placement.vacancyTitle} · {placement.employerName}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Rating from 1 to 5" error={errors.rating?.message}>
            <Select {...register("rating", { valueAsNumber: true })}>
              {[1, 2, 3, 4, 5].map((rating) => (
                <option key={rating} value={rating}>
                  {rating}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Comment" error={errors.comment?.message}>
            <Textarea {...register("comment")} placeholder="What stood out about this placement?" />
          </Field>
          {mutation.isError && (
            <p className="text-sm text-danger" role="alert">
              {mutation.error instanceof Error
                ? mutation.error.message
                : "Unable to submit review."}
            </p>
          )}
          <Button type="submit" loading={mutation.isPending}>
            Submit review
          </Button>
        </form>
      ) : (
        <div className="mt-5">
          <EmptyState
            title="No placements to review yet"
            action={
              <Link className="text-sm text-accent-text underline" href="/seeker/applications">
                Go to Applications
              </Link>
            }
          />
        </div>
      )}
    </Card>
  );
}
