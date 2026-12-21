import {
  ActiveRole,
  ReportStatus,
  ReviewAuthorSide,
  ReviewStatus,
} from "../../src/generated/prisma/enums.js";
import { daysFromNow } from "./helpers.js";

type ReviewRow = [
  id: string,
  placementId: string,
  reviewerId: string,
  employerId: string,
  authorSide: ReviewAuthorSide,
  rating: number,
  role: string | null,
  comment: string,
  daysAgo: number,
];

/** What each employer wrote about the worker's skills or job performance, by review ID. */
const performanceByReviewId: Record<string, string> = {
  "review-3": "Ran the kitchen line well and trained two new staff.",
  "review-4": "Delivered every design on schedule with few revisions.",
};

const reviewRows: ReviewRow[] = [
  [
    "review-1",
    "placement-1",
    "usr-seeker",
    "emp-abuja-care",
    ReviewAuthorSide.SEEKER,
    5,
    "Kitchen Supervisor",
    "Clear communication and a smooth start.",
    -3,
  ],
  [
    "review-2",
    "placement-2",
    // The demo seeker is the worker on placement-2 (app-9), so the seeker review is theirs.
    "usr-seeker",
    "emp-ibadan-foods",
    ReviewAuthorSide.SEEKER,
    4,
    "Graphic Designer",
    "Paid on time and the room was ready on day one.",
    -45,
  ],
  [
    "review-3",
    "placement-1",
    "usr-employer",
    "emp-abuja-care",
    ReviewAuthorSide.EMPLOYER,
    4,
    "Kitchen Supervisor",
    "Punctual and reliable worker; followed all instructions.",
    -12,
  ],
  [
    "review-4",
    "placement-2",
    "usr-owner-ibadan",
    "emp-ibadan-foods",
    ReviewAuthorSide.EMPLOYER,
    5,
    "Graphic Designer",
    "Great communication and paid promptly.",
    -22,
  ],
];

export const reviews = reviewRows.map(
  ([id, placementId, reviewerId, employerId, authorSide, rating, role, comment, daysAgo]) => ({
    id,
    placementId,
    reviewerId,
    employerId,
    authorSide,
    rating,
    role,
    comment,
    performance: performanceByReviewId[id] ?? null,
    status: ReviewStatus.VISIBLE,
    createdAt: daysFromNow(daysAgo),
  }),
);

export const notifications = [
  {
    id: "note-1",
    userId: "usr-seeker",
    role: ActiveRole.SEEKER,
    title: "Application shortlisted",
    message: "Your application has moved to the shortlist.",
    href: "/seeker/applications/app-3",
    readAt: null,
    createdAt: daysFromNow(0),
  },
  {
    id: "note-2",
    userId: "usr-seeker",
    role: ActiveRole.SEEKER,
    title: "Stay safe",
    message: "No upfront fees are ever required.",
    href: "/safety",
    readAt: daysFromNow(-1),
    createdAt: daysFromNow(-1),
  },
];

export const notificationPreferences = [
  {
    event: "email_verification",
    label: "Email verification",
    enabled: true,
    locked: true,
    explanation: "Required for account security.",
  },
  {
    event: "password_reset",
    label: "Password reset",
    enabled: true,
    locked: true,
    explanation: "Required for account security.",
  },
  {
    event: "security_alerts",
    label: "Security alerts",
    enabled: true,
    locked: true,
    explanation: "Required for account security.",
  },
  {
    event: "offers",
    label: "Offers",
    enabled: true,
    locked: true,
    explanation: "Offer notifications cannot be disabled.",
  },
  {
    event: "application_updates",
    label: "Application updates",
    enabled: true,
    locked: false,
    explanation: "Get told when an employer moves your application.",
  },
  {
    event: "saved_searches",
    label: "Saved search updates",
    enabled: false,
    locked: false,
    explanation: "Occasional updates when new jobs match your saved searches.",
  },
].map((preference) => ({ ...preference, userId: "usr-seeker" }));

export const reviewReports = [
  {
    id: "review-report-1",
    reviewId: "review-1",
    reporterUserId: "usr-reviewer-2",
    reason: "offensive_or_abusive",
    details: "The review contains abusive language.",
    status: ReportStatus.OPEN,
    createdAt: daysFromNow(-1),
  },
];

export const listingReports = [
  {
    id: "listing-report-1",
    jobId: "vac-1",
    reporterUserId: "usr-seeker",
    reason: "fake_or_misleading",
    details: "The listing appears to duplicate an existing advert.",
    status: ReportStatus.OPEN,
    createdAt: daysFromNow(-2),
  },
];
