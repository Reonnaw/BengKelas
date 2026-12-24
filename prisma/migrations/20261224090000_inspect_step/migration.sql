-- AlterEnum
ALTER TYPE "StepType" ADD VALUE 'INSPECT';

-- AlterTable
ALTER TABLE "Case" ADD COLUMN     "failedInspections" "Component"[] DEFAULT ARRAY[]::"Component"[];

-- AlterTable
ALTER TABLE "Step" ADD COLUMN     "isFaulty" BOOLEAN;
