import {
  AccommodationCost,
  AccommodationDistance,
  AccommodationSharing,
  JobStatus,
  JobType,
} from "../../src/generated/prisma/enums.js";
import { daysFromNow, slugify } from "./helpers.js";
import { skillIdByName, skillNames } from "./taxonomy.js";

const employers = [
  "emp-lagos-works",
  "emp-abuja-care",
  "emp-rivers-logistics",
  "emp-ibadan-foods",
  "emp-kano-trade",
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

const closedIndexes = new Set([2, 11]);

const jobTypes: JobType[] = [JobType.FULL_TIME, JobType.CONTRACT, JobType.PART_TIME];

const accommodationShapes = [
  {
    provided: true,
    sharing: AccommodationSharing.SHARED,
    cost: AccommodationCost.FREE,
    distance: AccommodationDistance.ON_SITE,
    meals: true,
    utilities: true,
  },
  {
    provided: true,
    sharing: AccommodationSharing.PRIVATE,
    cost: AccommodationCost.DEDUCTED,
    deductionAmount: 35_000,
    distance: AccommodationDistance.WALKING,
    meals: true,
    utilities: true,
  },
  {
    provided: true,
    sharing: AccommodationSharing.SHARED,
    cost: AccommodationCost.FREE,
    distance: AccommodationDistance.KM,
    distanceKm: 3,
    meals: true,
    utilities: true,
    transport: true,
  },
  {
    provided: false,
    sharing: AccommodationSharing.SHARED,
    cost: AccommodationCost.FREE,
    distance: AccommodationDistance.ON_SITE,
  },
];

const formatter = new Intl.NumberFormat("en-US");

export const jobs = titles.map((title, index) => {
  const closed = closedIndexes.has(index);
  const salary = 120_000 + index * 25_000;
  return {
    id: `vac-${index + 1}`,
    employerId: employers[index % employers.length],
    slug: `${slugify(title)}-${index + 1}`,
    title,
    categoryId: index % 2 === 0 ? "cat-technology" : "cat-operations",
    jobType: jobTypes[index % jobTypes.length],
    location: cities[index % cities.length],
    description: `Join this employer as a ${title}. This role connects you directly with the employer; agreed terms are confirmed before placement.`,
    salaryTerms: `₦${formatter.format(salary)} monthly agreed terms`,
    postedDate: daysFromNow(-(1 + index)),
    closingDate: daysFromNow(closed ? -3 : 2 + index * 2),
    status: closed ? JobStatus.CLOSED : JobStatus.LIVE,
  };
});

export const jobAccommodations = jobs.map((job, index) => ({
  jobId: job.id,
  ...accommodationShapes[index % accommodationShapes.length],
}));

export const jobSkills = jobs.flatMap((job, index) => {
  const offsets = [index, index + 1, index + 8];
  return offsets.map((offset) => {
    const name = skillNames[offset % skillNames.length] ?? skillNames[0] ?? "";
    return { jobId: job.id, skillId: skillIdByName.get(name) ?? "" };
  });
});
