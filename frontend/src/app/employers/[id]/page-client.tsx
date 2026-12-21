"use client";

import { notFound, useParams } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Avatar, CoverPhoto, Modal, RatingMarks, VerifiedMark } from "@/components/ui";
import { VacancyCard } from "@/components/vacancies/vacancy-card";
import { fetchEmployer, listEmployerReviews, listVacancies } from "@/services/seeker";
import { isNotFoundError } from "@/lib/errors";
import { coverPhotoFor } from "@/lib/city-photos";
import { formatReviewCount } from "@/lib/format";
import type { Employer, Review, Vacancy } from "@/types";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function EmployerReviews({
  reviews,
  showAll,
  setShowAll,
}: {
  reviews: Review[];
  showAll: boolean;
  setShowAll: (showAll: boolean) => void;
}) {
  const [reportOpen, setReportOpen] = useState(false);
  const visibleReviews = showAll ? reviews : reviews.slice(0, 5);

  return (
    <section className="mt-[60px]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="m-0 font-display text-[28px] leading-none">What workers say</h2>
        <p className="shrink-0 text-[13px] text-muted">
          Reviews come only from confirmed placements.
        </p>
      </div>
      <div className="mt-6 grid gap-4">
        {visibleReviews.length ? (
          visibleReviews.map((review) => (
            <article
              key={review.id}
              className="rounded-[20px] border border-border/70 bg-surface-raised p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-baseline gap-2">
                    <h3 className="m-0 font-display text-[24px] leading-tight">
                      {review.role ?? "Worker"}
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
      {reviews.length > 5 && !showAll && (
        <button
          type="button"
          className="mt-6 self-start text-[13px] font-semibold text-ink underline"
          onClick={() => setShowAll(true)}
        >
          Show all {reviews.length} reviews
        </button>
      )}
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

function monthYear(value: string) {
  return new Intl.DateTimeFormat("en-NG", {
    timeZone: "Africa/Lagos",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

export default function EmployerProfileClient() {
  const { id } = useParams<{ id: string }>();
  const [employer, setEmployer] = useState<Employer | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [openVacancies, setOpenVacancies] = useState<Vacancy[]>([]);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const employer = await fetchEmployer(id);
        if (!cancelled) setEmployer(employer);
        const [reviewList, allVacancies] = await Promise.all([
          listEmployerReviews(id),
          listVacancies().then((page) => page.items),
        ]);
        if (!cancelled) {
          setReviews(reviewList);
          setOpenVacancies(
            allVacancies.filter(
              (vacancy) => vacancy.employerId === id && vacancy.status === "OPEN",
            ),
          );
        }
      } catch (err) {
        if (!cancelled) setError(err as Error);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (error) {
    // A missing business is a 404 page; any other failure goes to the error page.
    if (isNotFoundError(error)) {
      notFound();
    }
    throw error;
  }

  if (!employer) {
    return null;
  }

  return (
    <div className="container-page flex flex-col gap-[22px] py-16 sm:py-24">
      <section className="relative">
        <CoverPhoto
          src={coverPhotoFor(employer)}
          alt={`${employer.location || "City"} view`}
          className="h-[180px] sm:h-[240px]"
        />
        <div className="absolute -bottom-12 left-[22px] hidden rounded-full ring-[5px] ring-white sm:block">
          <Avatar initials={initials(employer.name)} alt={employer.name} size={96} />
        </div>
        <div className="absolute -bottom-9 left-[22px] rounded-full ring-[5px] ring-white sm:hidden">
          <Avatar initials={initials(employer.name)} alt={employer.name} size={72} />
        </div>
      </section>

      <div className="px-6 pt-[64px] pb-8 sm:pt-[52px]">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="m-0 font-display text-[32px] leading-none">{employer.name}</h1>
          {employer.verificationStatus === "VERIFIED" && (
            <>
              <VerifiedMark size={20} />
              <span className="text-[13px] font-semibold">Verified employer</span>
            </>
          )}
        </div>
        <p className="mt-1 text-[13px] text-secondary">{employer.location}</p>
        <p className="mt-2 text-[15px] leading-[1.7] max-w-[68ch]">{employer.description}</p>
        <p className="mt-4 text-[15px] font-semibold">
          {employer.reviewCount > 0
            ? `${employer.averageRating.toFixed(1)} ★ from ${formatReviewCount(
                employer.reviewCount,
              )}`
            : "No reviews yet"}
        </p>
      </div>

      <section className="mt-[48px]">
        <h2 className="m-0 font-display text-[28px] leading-none">
          Open jobs ({openVacancies.length})
        </h2>
        <div
          className="mt-6 grid gap-[22px]"
          style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(300px, 100%), 1fr))" }}
        >
          {openVacancies.length ? (
            openVacancies.map((vacancy) => (
              <VacancyCard
                key={vacancy.id}
                vacancy={vacancy}
                href={`/vacancies?job=${encodeURIComponent(vacancy.slug)}`}
              />
            ))
          ) : (
            <p className="text-[15px] text-secondary">No open jobs right now.</p>
          )}
        </div>
      </section>

      <EmployerReviews reviews={reviews} showAll={showAllReviews} setShowAll={setShowAllReviews} />
    </div>
  );
}
