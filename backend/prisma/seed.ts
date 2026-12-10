import process from "node:process";

import { prisma } from "../src/lib/prisma.js";
import { hashPassword } from "../src/lib/password.js";
import {
  applications,
  applicationEvents,
  interviews,
  offers,
  placements,
} from "./seed-data/applications.js";
import { employers } from "./seed-data/employers.js";
import { DEMO_PASSWORD, slugify } from "./seed-data/helpers.js";
import { jobAccommodations, jobSkills, jobs } from "./seed-data/jobs.js";
import { notificationPreferences, notifications, reviews } from "./seed-data/reviews.js";
import { categories, skillIdByName, skills } from "./seed-data/taxonomy.js";
import {
  documents,
  seekerProfiles,
  seekerSkillsByProfile,
  userRoles,
  users,
} from "./seed-data/users.js";

async function clearDatabase() {
  await prisma.$transaction([
    prisma.adminAction.deleteMany(),
    prisma.notificationPreference.deleteMany(),
    prisma.notification.deleteMany(),
    prisma.savedJob.deleteMany(),
    prisma.listingReport.deleteMany(),
    prisma.reviewReport.deleteMany(),
    prisma.review.deleteMany(),
    prisma.placement.deleteMany(),
    prisma.offer.deleteMany(),
    prisma.interview.deleteMany(),
    prisma.applicationStatusEvent.deleteMany(),
    prisma.application.deleteMany(),
    prisma.jobSkill.deleteMany(),
    prisma.seekerSkill.deleteMany(),
    prisma.jobAccommodation.deleteMany(),
    prisma.job.deleteMany(),
    prisma.employer.deleteMany(),
    prisma.document.deleteMany(),
    prisma.seekerProfile.deleteMany(),
    prisma.skill.deleteMany(),
    prisma.category.deleteMany(),
    prisma.emailToken.deleteMany(),
    prisma.session.deleteMany(),
    prisma.userRole.deleteMany(),
    prisma.user.deleteMany(),
  ]);
}

async function seed() {
  await clearDatabase();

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
  await prisma.job.createMany({ data: jobs });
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
  await prisma.notification.createMany({ data: notifications });
  await prisma.notificationPreference.createMany({ data: notificationPreferences });

  for (const employer of employers) {
    const own = reviews.filter((review) => review.employerId === employer.id);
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
