-- CreateEnum
CREATE TYPE "ReviewAuthorSide" AS ENUM ('SEEKER', 'EMPLOYER');

-- AlterTable
ALTER TABLE "Review" ADD COLUMN "authorSide" "ReviewAuthorSide" NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Review_placementId_authorSide_key" ON "Review"("placementId", "authorSide");
