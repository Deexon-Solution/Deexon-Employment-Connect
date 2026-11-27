"use client";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button, Card, EmptyState, ErrorState, Field, Select, Skeleton, Textarea, Toast } from "@/components/ui";
import { formatDate } from "@/lib/format";
import { reviewSchema } from "@/schemas/seeker";
import { createReview, listMyReviews, listReviewablePlacements } from "@/services/seeker";

const formSchema = reviewSchema.extend({ placementId: z.string().min(1, "Select a placement.") });
type FormValues = z.infer<typeof formSchema>;

export default function Reviews() {
  const queryClient = useQueryClient();
  const [success, setSuccess] = useState("");
  const placementsQuery = useQuery({ queryKey: ["reviewable-placements"], queryFn: listReviewablePlacements });
  const reviewsQuery = useQuery({ queryKey: ["my-reviews"], queryFn: listMyReviews });
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { placementId: "", rating: 5, comment: "" },
  });
  const mutation = useMutation({
    mutationFn: (values: FormValues) => {
      const placement = placementsQuery.data?.find((item) => item.id === values.placementId);
      if (!placement) throw new Error("Select a placement to review.");
      return createReview({ placementId: placement.id, employerId: placement.employerId, rating: values.rating, comment: values.comment });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviewable-placements"] });
      queryClient.invalidateQueries({ queryKey: ["my-reviews"] });
      reset({ placementId: "", rating: 5, comment: "" });
      setSuccess("Review submitted.");
    },
  });
  const placements = placementsQuery.data ?? [];
  const myReviews = reviewsQuery.data ?? [];
  const retry = () => {
    placementsQuery.refetch();
    reviewsQuery.refetch();
  };

  return (
    <div>
      <p className="font-mono text-xs uppercase tracking-[.18em] text-accent-text">Reviews</p>
      <h1 className="mt-3 text-4xl">Share your experience</h1>
      {placementsQuery.isLoading || reviewsQuery.isLoading ? (
        <div className="mt-8 grid gap-4">
          <Skeleton className="h-72" />
          <Skeleton className="h-48" />
        </div>
      ) : placementsQuery.isError || reviewsQuery.isError ? (
        <div className="mt-8">
          <ErrorState onRetry={retry} />
        </div>
      ) : (
        <>
          <Card className="mt-8 max-w-2xl">
            <h2 className="text-xl">Review a confirmed placement</h2>
            <p className="mt-2 text-secondary">Reviews are available only after both sides confirm placement.</p>
            {placements.length ? (
              <form className="mt-5 grid gap-4" onSubmit={handleSubmit((values) => mutation.mutate(values))}>
                <Field label="Placement" error={errors.placementId?.message}>
                  <Select {...register("placementId")}>
                    <option value="">Select a confirmed placement</option>
                    {placements.map((placement) => (
                      <option key={placement.id} value={placement.id}>{placement.vacancyTitle} · {placement.employerName}</option>
                    ))}
                  </Select>
                </Field>
                <Field label="Rating from 1 to 5" error={errors.rating?.message}>
                  <Select {...register("rating", { valueAsNumber: true })}>
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <option key={rating} value={rating}>{rating}</option>
                    ))}
                  </Select>
                </Field>
                <Field label="Comment" error={errors.comment?.message}>
                  <Textarea {...register("comment")} placeholder="What stood out about this placement?" />
                </Field>
                {mutation.isError && (
                  <p className="text-sm text-danger" role="alert">
                    {mutation.error instanceof Error ? mutation.error.message : "Unable to submit review."}
                  </p>
                )}
                <Button type="submit" loading={mutation.isPending}>Submit review</Button>
              </form>
            ) : (
              <div className="mt-5">
                <EmptyState
                  title="No placements to review yet"
                  action={<Link className="text-sm text-accent-text underline" href="/seeker/applications">Go to Applications</Link>}
                />
              </div>
            )}
          </Card>
          <div className="mt-8 grid gap-4">
            <h2 className="text-xl">Reviews you have written</h2>
            {myReviews.length ? myReviews.map((review) => (
              <Card key={review.id}>
                <p className="text-xs text-muted">{review.rating}/5 · {review.status.replaceAll("_", " ")}</p>
                <p className="mt-3">{review.comment}</p>
                <p className="mt-2 text-xs text-muted"><time dateTime={review.createdAt}>{formatDate(review.createdAt)}</time></p>
              </Card>
            )) : <EmptyState title="You have not written any reviews" />}
          </div>
        </>
      )}
      <Toast message={success} />
    </div>
  );
}
