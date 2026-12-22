import type {
  Application,
  Employer,
  Notification,
  NotificationPreference,
  Review,
  SeekerProfile,
  Vacancy,
} from "@/types";

import { daysFromNow } from "./dates";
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
    averageRating: 0,
    reviewCount: 0,
  },
  {
    id: "emp-abuja-care",
    name: "Abuja Care Network",
    description: "Community-focused healthcare services.",
    location: "Abuja",
    verificationStatus: "VERIFIED",
    averageRating: 0,
    reviewCount: 0,
  },
  {
    id: "emp-rivers-logistics",
    name: "Rivers Logistics",
    description: "Reliable regional logistics and distribution.",
    location: "Port Harcourt",
    verificationStatus: "VERIFIED",
    averageRating: 0,
    reviewCount: 0,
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
    averageRating: 0,
    reviewCount: 0,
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
const closedVacancyIndexes = new Set([2, 11]);
export const vacancies: Vacancy[] = titles.map((title, index) => {
  const city = cities[index % cities.length];
  const employer = employers[index % employers.length];
  const closed = closedVacancyIndexes.has(index);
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
    postedDate: daysFromNow(-(1 + index)),
    closingDate: daysFromNow(closed ? -3 : 2 + index * 2),
    status: closed ? "CLOSED" : "OPEN",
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
  availableFrom: daysFromNow(14).slice(0, 10),
  education: "B.Sc. Computer Science",
  experience: "Two years building web interfaces.",
  skills: ["React", "TypeScript", "JavaScript"],
  preferredCategories: ["Technology"],
  documents: [
    { id: "doc-cv", name: "amara-okafor-cv.pdf", type: "CV", size: 420000, status: "READY" },
  ],
  educationHistory: [],
  experienceHistory: [],
};
function applicationHistory(index: number, status: Application["status"]) {
  const appliedOffset = -(1 + index * 2);
  const history: Array<{ status: Application["status"]; offset: number }> = [
    { status: "SUBMITTED", offset: appliedOffset },
  ];
  if (status !== "SUBMITTED") {
    history.push({ status: "UNDER_REVIEW", offset: appliedOffset + 1 });
  }
  if (status === "OFFER" || status === "PLACEMENT") {
    history.push({ status: "SHORTLISTED", offset: appliedOffset + 3 });
    history.push({ status: "INTERVIEW_SCHEDULED", offset: appliedOffset + 4 });
    history.push({ status: "INTERVIEW_COMPLETED", offset: appliedOffset + 6 });
    history.push({ status: "OFFER", offset: appliedOffset + 8 });
  }
  return {
    appliedAt: daysFromNow(appliedOffset),
    updatedAt: daysFromNow(history[history.length - 1].offset),
    statusHistory: history.map((entry) => ({
      status: entry.status,
      date: daysFromNow(entry.offset),
    })),
  };
}
const seededApplications: Application[] = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "SHORTLISTED",
  "INTERVIEW_SCHEDULED",
  "INTERVIEW_COMPLETED",
  "OFFER",
  "PLACEMENT",
  "REJECTED",
].map((status, index) => {
  const dates = applicationHistory(index, status as Application["status"]);
  return {
    id: `app-${index + 1}`,
    vacancyId: vacancies[index].id,
    seekerId: "usr-seeker",
    status: status as Application["status"],
    appliedAt: dates.appliedAt,
    updatedAt: dates.updatedAt,
    statusHistory: dates.statusHistory,
    interview:
      status === "INTERVIEW_SCHEDULED" || status === "INTERVIEW_COMPLETED"
        ? {
            date: daysFromNow(status === "INTERVIEW_SCHEDULED" ? 3 : -2),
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
            startDate: daysFromNow(7 + (index % 3) * 7),
            accommodationTerms: "Shared accommodation provided free on site.",
          }
        : undefined,
    placement:
      status === "PLACEMENT"
        ? { id: "placement-1", confirmed: true, confirmedAt: daysFromNow(-3) }
        : undefined,
  };
});
export const applications: Application[] = [
  ...seededApplications,
  {
    id: "app-9",
    vacancyId: "vac-9",
    seekerId: "usr-seeker",
    status: "PLACEMENT",
    appliedAt: daysFromNow(-20),
    updatedAt: daysFromNow(-6),
    statusHistory: [
      { status: "SUBMITTED", date: daysFromNow(-20) },
      { status: "UNDER_REVIEW", date: daysFromNow(-19) },
      { status: "SHORTLISTED", date: daysFromNow(-16) },
      { status: "INTERVIEW_SCHEDULED", date: daysFromNow(-14) },
      { status: "INTERVIEW_COMPLETED", date: daysFromNow(-12) },
      { status: "OFFER", date: daysFromNow(-9) },
    ],
    offer: {
      id: "offer-2",
      role: "Graphic Designer",
      salaryTerms: "₦300,000 monthly agreed terms",
      startDate: daysFromNow(-6),
      accommodationTerms: "Shared accommodation provided free on site.",
    },
    placement: { id: "placement-2", confirmed: true, confirmedAt: daysFromNow(-6) },
  },
];
export const reviews: Review[] = [
  {
    id: "review-1",
    placementId: "placement-1",
    reviewerId: "usr-seeker",
    employerId: employers[0].id,
    rating: 5,
    comment: "Clear communication and a smooth start.",
    status: "VISIBLE",
    createdAt: daysFromNow(-3),
  },
  {
    id: "review-2",
    placementId: "placement-1",
    reviewerId: "usr-reviewer-2",
    employerId: employers[0].id,
    rating: 4,
    role: "Data Entry Officer",
    comment: "Paid on time and the room was ready on day one.",
    status: "VISIBLE",
    createdAt: daysFromNow(-45),
  },
  {
    id: "review-3",
    placementId: "placement-1",
    reviewerId: "usr-reviewer-3",
    employerId: employers[0].id,
    rating: 5,
    role: "Operations Coordinator",
    comment: "Straightforward process from application to start.",
    status: "VISIBLE",
    createdAt: daysFromNow(-110),
  },
  {
    id: "review-4",
    placementId: "placement-2",
    reviewerId: "usr-reviewer-4",
    employerId: employers[0].id,
    rating: 3,
    role: "Customer Support Associate",
    comment: "Good work overall; onboarding took a day longer than expected.",
    status: "VISIBLE",
    createdAt: daysFromNow(-200),
  },
  {
    id: "review-5",
    placementId: "placement-1",
    reviewerId: "usr-reviewer-5",
    employerId: employers[1].id,
    rating: 5,
    role: "Care Assistant",
    comment: "The team welcomed me and explained everything clearly.",
    status: "VISIBLE",
    createdAt: daysFromNow(-60),
  },
  {
    id: "review-6",
    placementId: "placement-1",
    reviewerId: "usr-reviewer-6",
    employerId: employers[1].id,
    rating: 4,
    role: "Teacher",
    comment: "Accommodation was clean and close to the site.",
    status: "VISIBLE",
    createdAt: daysFromNow(-150),
  },
  {
    id: "review-7",
    placementId: "placement-2",
    reviewerId: "usr-reviewer-7",
    employerId: employers[1].id,
    rating: 3,
    role: "Sales Representative",
    comment: "Steady work with clear weekly pay terms.",
    status: "VISIBLE",
    createdAt: daysFromNow(-300),
  },
  {
    id: "review-8",
    placementId: "placement-1",
    reviewerId: "usr-reviewer-8",
    employerId: employers[2].id,
    rating: 4,
    role: "Logistics Assistant",
    comment: "The loading dock runs smoothly and the pay is fair.",
    status: "VISIBLE",
    createdAt: daysFromNow(-25),
  },
  {
    id: "review-9",
    placementId: "placement-1",
    reviewerId: "usr-reviewer-9",
    employerId: employers[2].id,
    rating: 5,
    role: "Bookkeeper",
    comment: "Paperwork was handled quickly, with no surprises.",
    status: "VISIBLE",
    createdAt: daysFromNow(-100),
  },
  {
    id: "review-10",
    placementId: "placement-2",
    reviewerId: "usr-reviewer-10",
    employerId: employers[2].id,
    rating: 4,
    role: "Security Officer",
    comment: "Clear shift times and a safe site.",
    status: "VISIBLE",
    createdAt: daysFromNow(-220),
  },
  {
    id: "review-11",
    placementId: "placement-1",
    reviewerId: "usr-reviewer-11",
    employerId: employers[4].id,
    rating: 5,
    role: "Electrician",
    comment: "The employer agreed terms up front and kept them.",
    status: "VISIBLE",
    createdAt: daysFromNow(-15),
  },
  {
    id: "review-12",
    placementId: "placement-2",
    reviewerId: "usr-reviewer-12",
    employerId: employers[4].id,
    rating: 3,
    role: "Kitchen Supervisor",
    comment: "A busy kitchen, but the staff look out for each other.",
    status: "VISIBLE",
    createdAt: daysFromNow(-180),
  },
  {
    id: "review-13",
    placementId: "placement-2",
    reviewerId: "usr-reviewer-13",
    employerId: employers[4].id,
    rating: 4,
    role: "Security Officer",
    comment: "Good communication from start to finish.",
    status: "VISIBLE",
    createdAt: daysFromNow(-270),
  },
];
export const notifications: Notification[] = [
  {
    id: "note-1",
    title: "Application shortlisted",
    message: "Your application has moved to the shortlist.",
    read: false,
    createdAt: daysFromNow(0),
    href: "/seeker/applications/app-3",
  },
  {
    id: "note-2",
    title: "Stay safe",
    message: "No upfront fees are ever required.",
    read: true,
    createdAt: daysFromNow(-1),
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
  {
    event: "application_updates",
    label: "Application updates",
    enabled: true,
    explanation: "Get told when an employer moves your application.",
  },
  {
    event: "saved_searches",
    label: "Saved search updates",
    enabled: false,
    explanation: "Occasional updates when new jobs match your saved searches.",
  },
];
