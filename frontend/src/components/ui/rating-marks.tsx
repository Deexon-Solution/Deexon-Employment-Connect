"use client";

import { cn } from "./cn";

/** Use to show a rating as filled square marks, as on the reviews page. */
export function RatingMarks({ rating }: { rating: number }) {
  return (
    <div className="flex gap-1" role="img" aria-label={`${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <span
          key={value}
          aria-hidden="true"
          className={cn(
            "size-4 border border-border",
            value <= rating ? "bg-accent" : "bg-surface",
          )}
        />
      ))}
    </div>
  );
}
