-- DropForeignKey
ALTER TABLE "IdempotencyKey" DROP CONSTRAINT "IdempotencyKey_userId_fkey";

-- AlterTable
ALTER TABLE "IdempotencyKey" ALTER COLUMN "response" SET DATA TYPE JSONB;

-- AlterTable
ALTER TABLE "Job" ALTER COLUMN "draftInput" SET DATA TYPE JSONB;

-- AddForeignKey
ALTER TABLE "IdempotencyKey" ADD CONSTRAINT "IdempotencyKey_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
