-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "rejectionReason" TEXT;

-- AlterTable
ALTER TABLE "Employer" ADD COLUMN     "suspendedAt" TIMESTAMP(3),
ADD COLUMN     "suspensionNote" TEXT;
