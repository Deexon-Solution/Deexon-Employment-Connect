import type {
  Application,
  Employer,
  Notification,
  NotificationPreference,
  Review,
  SeekerProfile,
  Vacancy,
} from "@/types";
const accommodation = (
  provided: boolean,
  sharing: "shared" | "private" = "shared",
  cost: "free" | "deducted" = "free",
  distance: "on_site" | "walking" | "km" = "on_site",
  distanceKm?: number,
) => ({
  provided,
  sharing,
  cost,
  deductionAmount: cost === "deducted" ? 35000 : undefined,
  distance,
  distanceKm,
  meals: provided,
  utilities: provided,
  transport: distance === "km",
});
export const skills = [
  "React",
  "TypeScript",
  "JavaScript",
  "Node.js",
  "Python",
  "SQL",
  "Excel",
  "Figma",
  "Customer service",
  "Sales",
  "Marketing",
  "Project management",
  "Bookkeeping",
  "Driving",
  "Tailoring",
  "Carpentry",
  "Welding",
  "Catering",
  "Nursing",
  "Teaching",
  "Security",
  "Cleaning",
  "Photography",
  "Video editing",
  "Data analysis",
  "Communication",
  "Leadership",
  "Research",
  "Writing",
  "Social media",
  "POS operations",
  "Inventory",
  "Logistics",
  "Electrical",
  "Plumbing",
  "Agriculture",
  "Hairdressing",
  "Makeup",
  "Fashion design",
  "Mechanical repair",
];
export const employers: Employer[] = [
  {
    id: "emp-lagos-works",
    name: "Lagos Works Ltd",
    description: "A growing technology and services company.",
    location: "Lagos",
    verificationStatus: "VERIFIED",
    averageRating: 4.7,
    reviewCount: 18,
  },
  {
    id: "emp-abuja-care",
    name: "Abuja Care Network",
    description: "Community-focused healthcare services.",
    location: "Abuja",
    verificationStatus: "VERIFIED",
    averageRating: 4.4,
    reviewCount: 11,
  },
  {
    id: "emp-rivers-logistics",
    name: "Rivers Logistics",
    description: "Reliable regional logistics and distribution.",
    location: "Port Harcourt",
    verificationStatus: "VERIFIED",
    averageRating: 4.2,
    reviewCount: 9,
  },
  {
    id: "emp-ibadan-foods",
    name: "Ibadan Foods",
    description: "Local food production and hospitality.",
    location: "Ibadan",
    verificationStatus: "PENDING",
    averageRating: 0,
    reviewCount: 0,
  },
  {
    id: "emp-kano-trade",
    name: "Kano Trade House",
    description: "Wholesale and retail operations.",
    location: "Kano",
    verificationStatus: "VERIFIED",
    averageRating: 4.1,
    reviewCount: 7,
  },
];
const cities = ["Lagos", "Abuja", "Port Harcourt", "Ibadan", "Kano"];
const titles = [
  "Frontend Developer",
  "Customer Support Associate",
  "Operations Coordinator",
  "Care Assistant",
  "Sales Representative",
  "Data Entry Officer",
  "Kitchen Supervisor",
  "Logistics Assistant",
  "Graphic Designer",
  "Security Officer",
  "Graduate Trainee",
  "Bookkeeper",
  "Teacher",
  "Electrician",
];
const FIXTURE_NOW = Date.parse("2026-11-24T08:00:00.000Z");
import { DAY_MS } from "@/lib/constants";
const fixtureDate = (offsetDays: number) =>
  new Date(FIXTURE_NOW + offsetDays * DAY_MS).toISOString();
export const vacancies: Vacancy[] = titles.map((title, index) => {
  const city = cities[index % cities.length];
  const employer = employers[index % employers.length];
  const closing = fixtureDate(index === 2 ? 2 : index === 11 ? -2 : 8 + index);
  return {
    id: `vac-${index + 1}`,
    slug: title.toLowerCase().replaceAll(" ", "-") + `-${index + 1}`,
    employerId: employer.id,
    title,
    category: index % 2 ? "Operations" : "Technology",
    location: city,
    jobType: index % 3 === 0 ? "Full-time" : index % 3 === 1 ? "Contract" : "Part-time",
    salaryTerms: `₦${(120000 + index * 25000).toLocaleString()} monthly agreed terms`,
    skills: [
      skills[index],
      skills[(index + 1) % skills.length],
      skills[(index + 8) % skills.length],
    ],
    postedDate: fixtureDate(-index),
    closingDate: closing,
    status: index === 11 ? "CLOSED" : "OPEN",
    accommodation:
      index % 4 === 0
        ? accommodation(true, "shared", "free")
        : index % 4 === 1
          ? accommodation(true, "private", "deducted", "walking")
          : index % 4 === 2
            ? accommodation(true, "shared", "free", "km", 3)
            : accommodation(false),
    description: `Join ${employer.name} as a ${title}. This role connects you directly with the employer; agreed terms are confirmed before placement.`,
  };
});
export const demoSeeker: SeekerProfile = {
  id: "profile-seeker",
  userId: "usr-seeker",
  fullName: "Amara Okafor",
  phone: "+2348012345678",
  email: "seeker@demo.com",
  location: "Lagos",
  needsAccommodation: true,
  accommodationSharing: "shared_ok",
  maxDistanceKind: "km",
  maxDistanceKm: 5,
  availableFrom: fixtureDate(14).slice(0, 10),
  education: "B.Sc. Computer Science",
  experience: "Two years building web interfaces.",
  skills: ["React", "TypeScript", "JavaScript"],
  preferredCategories: ["Technology"],
  documents: [
    { id: "doc-cv", name: "amara-okafor-cv.pdf", type: "CV", size: 420000, status: "READY" },
  ],
};
const histories = (status: Application["status"]) => [
  { status: "SUBMITTED" as const, date: "2026-01-03" },
  ...(status !== "SUBMITTED" ? [{ status: "UNDER_REVIEW" as const, date: "2026-01-05" }] : []),
  ...(status === "OFFER" || status === "PLACEMENT"
    ? [
        { status: "SHORTLISTED" as const, date: "2026-01-08" },
        { status: "INTERVIEW_SCHEDULED" as const, date: "2026-01-10" },
        { status: "INTERVIEW_COMPLETED" as const, date: "2026-01-12" },
        { status: "OFFER" as const, date: "2026-01-14" },
      ]
    : []),
];
export const applications: Application[] = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "SHORTLISTED",
  "INTERVIEW_SCHEDULED",
  "INTERVIEW_COMPLETED",
  "OFFER",
  "PLACEMENT",
  "REJECTED",
].map((status, index) => ({
  id: `app-${index + 1}`,
  vacancyId: vacancies[index].id,
  seekerId: "usr-seeker",
  status: status as Application["status"],
  appliedAt: "2026-01-03",
  updatedAt: "2026-01-14",
  statusHistory: histories(status as Application["status"]),
  interview:
    status === "INTERVIEW_SCHEDULED" || status === "INTERVIEW_COMPLETED"
      ? {
          date: "2026-01-20",
          time: "10:00",
          mode: "VIDEO",
          notes: "Bring examples of recent work.",
        }
      : undefined,
  offer:
    status === "OFFER" || status === "PLACEMENT"
      ? {
          id: "offer-1",
          role: vacancies[index].title,
          salaryTerms: "₦250,000 monthly agreed terms",
          startDate: "2026-02-01",
          accommodationTerms: "Shared accommodation provided free on site.",
        }
      : undefined,
  placement:
    status === "PLACEMENT"
      ? { id: "placement-1", confirmed: true, confirmedAt: "2026-01-16" }
      : undefined,
}));
export const reviews: Review[] = [
  {
    id: "review-1",
    placementId: "placement-1",
    reviewerId: "usr-seeker",
    employerId: employers[0].id,
    rating: 5,
    comment: "Clear communication and a smooth start.",
    status: "VISIBLE",
    createdAt: "2026-02-10",
  },
];
export const notifications: Notification[] = [
  {
    id: "note-1",
    title: "Application shortlisted",
    message: "Your application has moved to the shortlist.",
    read: false,
    createdAt: "2026-01-08",
    href: "/seeker/applications/app-3",
  },
  {
    id: "note-2",
    title: "Stay safe",
    message: "No upfront fees are ever required.",
    read: true,
    createdAt: "2026-01-05",
    href: "/safety",
  },
];
export const notificationPreferences: NotificationPreference[] = [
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
  { event: "application_updates", label: "Application updates", enabled: true },
  { event: "saved_searches", label: "Saved search updates", enabled: false },
];
