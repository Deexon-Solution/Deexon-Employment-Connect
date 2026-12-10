import { daysFromNow } from "@/mocks/dates";
import type { EmployerVacancy, VacancyInput } from "@/types";

export type EmployerVacancyRecord = Omit<EmployerVacancy, "applicantCounts">;

type ModerationExample = Pick<EmployerVacancyRecord, "id" | "employerId" | "moderationNote"> & {
  moderationStatus: Extract<
    EmployerVacancyRecord["moderationStatus"],
    "DRAFT" | "PENDING_REVIEW" | "CHANGES_REQUESTED" | "CLOSED"
  >;
  input: Pick<VacancyInput, "title" | "location" | "description" | "requirements" | "skills"> &
    Partial<Pick<VacancyInput, "salaryTerms" | "accommodation">>;
};

function example({ id, employerId, moderationStatus, moderationNote, input }: ModerationExample) {
  const closed = moderationStatus === "CLOSED";
  const draft = moderationStatus === "DRAFT";
  const fields: VacancyInput = {
    category: "Operations",
    jobType: "Full-time",
    salaryTerms: draft ? "" : "₦140,000 monthly",
    closingDate: draft ? "" : daysFromNow(closed ? -14 : 24),
    accommodation: {
      provided: false,
      sharing: "shared",
      cost: "free",
      distance: "on_site",
      meals: false,
      utilities: false,
      transport: false,
    },
    ...input,
  };
  return {
    ...fields,
    id,
    slug: id,
    employerId,
    postedDate: daysFromNow(closed ? -30 : -5),
    status: closed ? "CLOSED" : "DRAFT",
    moderationStatus,
    moderationNote,
    updatedAt: daysFromNow(closed ? -14 : -2),
    draftInput: draft
      ? { ...input, category: fields.category, jobType: fields.jobType }
      : undefined,
  } satisfies EmployerVacancyRecord;
}

export const employerModerationExamples: EmployerVacancyRecord[] = [
  example({
    id: "abuja-front-desk",
    employerId: "emp-abuja-care",
    moderationStatus: "DRAFT",
    input: {
      title: "Front Desk Receptionist",
      location: "Wuse II, Abuja",
      description: "Welcome visitors, arrange appointments and answer calls at the care home.",
      requirements: ["Keep a clear appointment register."],
      skills: ["Customer service"],
    },
  }),
  example({
    id: "abuja-care-home-cook",
    employerId: "emp-abuja-care",
    moderationStatus: "PENDING_REVIEW",
    input: {
      title: "Care Home Cook",
      location: "Garki, Abuja",
      description: "Prepare daily meals for residents and keep the kitchen clean.",
      requirements: ["Plan menus around residents' dietary needs."],
      skills: ["Catering"],
    },
  }),
  example({
    id: "abuja-night-caregiver",
    employerId: "emp-abuja-care",
    moderationStatus: "CHANGES_REQUESTED",
    moderationNote:
      "State the deduction in naira per month and say whether utilities are included.",
    input: {
      title: "Night Shift Caregiver",
      location: "Maitama, Abuja",
      description: "Support residents overnight and hand over to the morning care team.",
      requirements: ["Have experience caring for older people."],
      skills: ["Nursing"],
      accommodation: {
        provided: true,
        sharing: "shared",
        cost: "deducted",
        deductionAmount: 15_000,
        distance: "on_site",
        meals: true,
        utilities: true,
        transport: false,
      },
    },
  }),
  example({
    id: "lagos-office-admin",
    employerId: "emp-lagos-works",
    moderationStatus: "DRAFT",
    input: {
      title: "Office Administrator",
      location: "Yaba, Lagos",
      description: "Coordinate bookings, orders and office records for the operations team.",
      requirements: ["Keep clear records and follow up on requests."],
      skills: ["Excel"],
    },
  }),
  example({
    id: "lagos-it-support",
    employerId: "emp-lagos-works",
    moderationStatus: "PENDING_REVIEW",
    input: {
      title: "IT Support Technician",
      location: "Ikeja, Lagos",
      description: "Set up laptops and help teammates resolve everyday software problems.",
      requirements: ["Explain technical problems in plain language."],
      skills: ["Communication"],
    },
  }),
  example({
    id: "lagos-facilities",
    employerId: "emp-lagos-works",
    moderationStatus: "CHANGES_REQUESTED",
    moderationNote: "Clarify the work days and whether weekend cover is required.",
    input: {
      title: "Facilities Assistant",
      location: "Surulere, Lagos",
      description: "Track supplies and coordinate minor repairs at the office.",
      requirements: ["Report hazards promptly to the facilities lead."],
      skills: ["Communication"],
    },
  }),
  example({
    id: "lagos-records-clerk",
    employerId: "emp-lagos-works",
    moderationStatus: "CLOSED",
    input: {
      title: "Records Clerk",
      location: "Yaba, Lagos",
      description: "Organise service records and update the team's shared register.",
      requirements: ["File records accurately."],
      skills: ["Excel"],
    },
  }),
];
