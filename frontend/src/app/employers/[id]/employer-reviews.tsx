"use client";

import Link from "next/link";
import { useState } from "react";

import { Modal, RatingMarks } from "@/components/ui";
import type { Employer, Review } from "@/types";

function monthYear(value: string) {
  return new Intl.DateTimeFormat("en-NG", {
    timeZone: "Africa/Lagos",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

export function EmployerReviews({ employer, reviews }: { employer: Employer; reviews: Review[] }) {
  const [reportOpen, setReportOpen] = useState(false);

  return (
    <section className="mt-[60px]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="m-0 font-display text-[28px] leading-none uppercase">WHAT WORKERS SAY</h2>
        <p className="shrink-0 text-[13px] text-muted">
          Reviews come only from confirmed placements.
        </p>
      </div>
      <div className="mt-6 grid gap-4">
        {reviews.length ? (
          reviews.map((review) => (
            <article key={review.id} className="border border-border bg-surface-raised p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-baseline gap-2">
                    <h3 className="m-0 font-display text-[24px] uppercase leading-tight">
                      {employer.name}
                    </h3>
                    <RatingMarks rating={review.rating} />
                  </div>
                </div>
                <time dateTime={review.createdAt} className="text-[13px] text-muted">
                  {monthYear(review.createdAt)}
                </time>
              </div>
              <p className="mt-4 text-[15px] leading-[1.7]">{review.comment}</p>
              <button
                type="button"
                className="mt-4 self-start text-[13px] text-ink underline"
                onClick={() => setReportOpen(true)}
              >
                Report
              </button>
            </article>
          ))
        ) : (
          <p className="text-[15px] text-secondary">No reviews yet.</p>
        )}
      </div>
      <Modal open={reportOpen} title="Report this review" onClose={() => setReportOpen(false)}>
        <p className="text-[15px] leading-[1.7]">
          Reports about reviews go to our support team.{" "}
          <Link href="/contact" className="underline">
            Contact us →
          </Link>
        </p>
      </Modal>
    </section>
  );
}
