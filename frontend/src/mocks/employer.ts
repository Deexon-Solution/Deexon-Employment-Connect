import { daysFromNow } from "@/mocks/dates";
import { employers, reviews, vacancies } from "@/mocks/seeker";
import { mockUsers } from "@/mocks/users";
import type { EmployerProfile } from "@/types";
import { employerModerationExamples, type EmployerVacancyRecord } from "./employer-vacancies";

export function employerRatings(employerId: string) {
  const visible = reviews.filter(
    (item) => item.employerId === employerId && item.status === "VISIBLE",
  );
  const total = visible.reduce((sum, item) => sum + item.rating, 0);
  return {
    averageRating: visible.length ? Math.round((10 * total) / visible.length) / 10 : 0,
    reviewCount: visible.length,
  };
}

const businessDetails = {
  "emp-abuja-care": {
    industry: "Healthcare and care homes",
    address: "14 Aminu Kano Crescent, Wuse II",
    state: "Federal Capital Territory",
    contactName: "Ngozi Nwosu",
    contactPhone: "+2348000000001",
  },
  "emp-lagos-works": {
    industry: "Technology and services",
    address: "Herbert Macaulay Way, Yaba",
    state: "Lagos",
    contactName: "Tunde Adeyemi",
    contactPhone: "+2348098765432",
  },
};

export const employerProfiles: EmployerProfile[] = Object.entries(businessDetails).map(
  ([id, details]) => {
    const employer = employers.find((item) => item.id === id);
    const user = mockUsers.find((item) => item.employerProfileId === id);
    if (!employer || !user) {
      throw new Error(`Missing demo employer or account: ${id}.`);
    }

    return {
      ...details,
      id,
      businessName: employer.name,
      description: employer.description,
      city: employer.location,
      contactEmail: user.email,
      verificationStatus: "VERIFIED",
      documents: [
        {
          id: `doc-cac-${id}`,
          name: `${id.slice(4)}-cac-certificate.pdf`,
          kind: "CAC_CERTIFICATE",
          size: 380_000,
          uploadedAt: daysFromNow(-25),
          status: "ACCEPTED",
        },
      ],
      ...employerRatings(id),
    };
  },
);

const requirementsByVacancy = new Map<string, string[]>([
  [
    "vac-1",
    ["Share examples of React and TypeScript work.", "Build accessible, responsive pages."],
  ],
  ["vac-2", ["Listen and communicate clearly with families.", "Keep accurate call records."]],
  ["vac-6", ["Check data for errors in Excel.", "Handle customer records confidentially."]],
  ["vac-7", ["Supervise kitchen staff.", "Follow food-safety and dietary requirements."]],
  ["vac-11", ["Show a willingness to learn.", "Be available for rotations across teams."]],
  ["vac-12", ["Reconcile ledgers in Excel.", "Prepare accurate monthly statements."]],
]);

const seededVacancies = vacancies.flatMap<EmployerVacancyRecord>((vacancy) => {
  const requirements = requirementsByVacancy.get(vacancy.id);
  if (!requirements) {
    return [];
  }
  const closed = vacancy.status === "CLOSED";
  return [
    {
      ...vacancy,
      requirements,
      moderationStatus: closed ? "CLOSED" : "LIVE",
      updatedAt: closed ? vacancy.closingDate : vacancy.postedDate,
    },
  ];
});

export const employerVacancies = [...seededVacancies, ...employerModerationExamples];
