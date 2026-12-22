-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "experienceEntryId" TEXT;

-- CreateTable
CREATE TABLE "ExperienceEntry" (
    "id" TEXT NOT NULL,
    "seekerProfileId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "organisation" TEXT NOT NULL,
    "field" TEXT,
    "startDate" TIMESTAMP(3),
    "endDate" TIMESTAMP(3),
    "isCurrent" BOOLEAN NOT NULL DEFAULT false,
    "description" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ExperienceEntry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ExperienceEntry_seekerProfileId_idx" ON "ExperienceEntry"("seekerProfileId");

-- CreateIndex
CREATE INDEX "Document_experienceEntryId_idx" ON "Document"("experienceEntryId");

-- AddForeignKey
ALTER TABLE "ExperienceEntry" ADD CONSTRAINT "ExperienceEntry_seekerProfileId_fkey" FOREIGN KEY ("seekerProfileId") REFERENCES "SeekerProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_experienceEntryId_fkey" FOREIGN KEY ("experienceEntryId") REFERENCES "ExperienceEntry"("id") ON DELETE SET NULL ON UPDATE CASCADE;
