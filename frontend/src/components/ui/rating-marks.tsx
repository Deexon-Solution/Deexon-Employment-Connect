"use client";

import { Star } from "lucide-react";

import { cn } from "./cn";

/** Use to show a rating as five stars, filled up to the rating. */
export function RatingMarks({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5" role="img" aria-label={`${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          aria-hidden="true"
          className={cn(
            "size-4",
            value <= rating ? "fill-accent text-accent" : "fill-transparent text-border",
          )}
        />
      ))}
    </div>
  );
}
