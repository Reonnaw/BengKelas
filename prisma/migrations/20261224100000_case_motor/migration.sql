-- CreateEnum
CREATE TYPE "Motor" AS ENUM ('MATIC', 'MANUAL', 'KOPLING');

-- AlterTable
ALTER TABLE "Case" ADD COLUMN     "motor" "Motor" NOT NULL DEFAULT 'MATIC';
