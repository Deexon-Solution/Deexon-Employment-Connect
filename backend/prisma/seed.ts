import process from "node:process";

import { prisma } from "../src/lib/prisma.js";
import { hashPassword } from "../src/lib/password.js";
import { clearDatabase } from "./clear.js";
import {
  applications,
  applicationEvents,
  interviews,
  offers,
  placements,
} from "./seed-data/applications.js";
import { employers } from "./seed-data/employers.js";
import { DEMO_PASSWORD, slugify } from "./seed-data/helpers.js";
import { jobAccommodations, jobSkills, jobs, pendingReviewJobs } from "./seed-data/jobs.js";
import {
  listingReports,
  notificationPreferences,
  notifications,
  reviewReports,
  reviews,
} from "./seed-data/reviews.js";
import { categories, skillIdByName, skills } from "./seed-data/taxonomy.js";
import {
  documents,
  seekerProfiles,
  seekerSkillsByProfile,
  userRoles,
  users,
} from "./seed-data/users.js";

async function seed() {
  await clearDatabase(prisma);

  const passwordHash = await hashPassword(DEMO_PASSWORD);
  const verifiedAt = new Date();

  await prisma.user.createMany({
    data: users.map((user) => ({
      id: user.id,
      email: user.email,
      passwordHash,
      emailVerifiedAt: verifiedAt,
      activeRole: user.activeRole,
    })),
  });
  await prisma.userRole.createMany({ data: userRoles });
  await prisma.category.createMany({
    data: categories.map((category) => ({ ...category, slug: slugify(category.name) })),
  });
  await prisma.skill.createMany({
    data: skills.map((skill) => ({ ...skill, slug: slugify(skill.name) })),
  });
  await prisma.seekerProfile.createMany({ data: seekerProfiles });
  await prisma.document.createMany({ data: documents });
  await prisma.employer.createMany({ data: employers });
  await prisma.job.createMany({ data: [...jobs, ...pendingReviewJobs] });
  await prisma.jobAccommodation.createMany({ data: jobAccommodations });
  await prisma.jobSkill.createMany({ data: jobSkills });
  await prisma.seekerSkill.createMany({
    data: seekerProfiles.flatMap((profile) =>
      (seekerSkillsByProfile[profile.id] ?? []).map((name) => ({
        seekerProfileId: profile.id,
        skillId: skillIdByName.get(name) ?? "",
      })),
    ),
  });
  await prisma.application.createMany({ data: applications });
  await prisma.applicationStatusEvent.createMany({ data: applicationEvents });
  await prisma.interview.createMany({ data: interviews });
  await prisma.offer.createMany({ data: offers });
  await prisma.placement.createMany({ data: placements });
  await prisma.review.createMany({ data: reviews });
  await prisma.reviewReport.createMany({ data: reviewReports });
  await prisma.listingReport.createMany({ data: listingReports });
  await prisma.savedJob.createMany({
    data: [
      { seekerId: "usr-seeker", jobId: "vac-1" },
      { seekerId: "usr-seeker", jobId: "vac-5" },
    ],
  });
  await prisma.notification.createMany({ data: notifications });
  await prisma.notificationPreference.createMany({ data: notificationPreferences });

  for (const employer of employers) {
    // Only seekers' reviews of the business count towards its public rating.
    const own = reviews.filter(
      (review) => review.employerId === employer.id && review.authorSide === "SEEKER",
    );
    const average = own.length
      ? Math.round((own.reduce((sum, review) => sum + review.rating, 0) / own.length) * 10) / 10
      : 0;
    await prisma.employer.update({
      where: { id: employer.id },
      data: { averageRating: average, reviewCount: own.length },
    });
  }

  console.log(
    `Seed complete: ${users.length} users, ${employers.length} employers, ${jobs.length} jobs, ` +
      `${applications.length} applications, ${reviews.length} reviews.`,
  );
}

seed()
  .catch((error: unknown) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
