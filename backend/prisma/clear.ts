import type { PrismaClient } from "../src/generated/prisma/client.js";

export async function clearDatabase(prisma: PrismaClient) {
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
    prisma.idempotencyKey.deleteMany(),
    prisma.session.deleteMany(),
    prisma.userRole.deleteMany(),
    prisma.user.deleteMany(),
  ]);
}
