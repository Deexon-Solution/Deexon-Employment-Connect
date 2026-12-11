-- AlterEnum
ALTER TYPE "public"."EmployerVerificationStatus" RENAME VALUE 'DRAFT' TO 'NOT_SUBMITTED';

-- AlterEnum
ALTER TYPE "public"."DocumentType" ADD VALUE 'CAC_CERTIFICATE';

-- AlterEnum
ALTER TYPE "public"."DocumentType" ADD VALUE 'ID';

-- AlterEnum
ALTER TYPE "public"."DocumentStatus" ADD VALUE 'UPLOADED';

-- AlterEnum
ALTER TYPE "public"."DocumentStatus" ADD VALUE 'ACCEPTED';

-- AlterEnum
ALTER TYPE "public"."DocumentStatus" ADD VALUE 'REJECTED';

-- AlterTable
ALTER TABLE "public"."Employer" ADD COLUMN "registrationNumber" TEXT;
ALTER TABLE "public"."Employer" ADD COLUMN "state" TEXT;
ALTER TABLE "public"."Employer" ADD COLUMN "website" TEXT;
ALTER TABLE "public"."Employer" ADD COLUMN "verificationNote" TEXT;
