-- CreateEnum
CREATE TYPE "Role" AS ENUM ('STUDENT', 'TEACHER');

-- CreateEnum
CREATE TYPE "Component" AS ENUM ('DISC', 'CALIPER_BODY', 'PISTON', 'PISTON_SEAL', 'INNER_PAD', 'OUTER_PAD', 'PAD_PIN', 'CALIPER_BOLTS');

-- CreateEnum
CREATE TYPE "Tool" AS ENUM ('VERNIER_CALIPER', 'MICROMETER');

-- CreateEnum
CREATE TYPE "Diagnosis" AS ENUM ('PADS_WORN', 'DISC_WORN', 'PISTON_STUCK', 'PISTON_SEAL_LEAK');

-- CreateEnum
CREATE TYPE "StepType" AS ENUM ('REMOVE', 'INSTALL', 'MEASURE', 'DIAGNOSE', 'REPLACE', 'FINISH');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Case" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "complaint" TEXT NOT NULL,
    "correctDiagnosis" "Diagnosis" NOT NULL,
    "partsToReplace" "Component"[],

    CONSTRAINT "Case_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CaseMeasurement" (
    "caseId" TEXT NOT NULL,
    "component" "Component" NOT NULL,
    "correctTool" "Tool" NOT NULL,
    "actualMm" DOUBLE PRECISION NOT NULL,
    "limitMm" DOUBLE PRECISION NOT NULL,
    "points" INTEGER NOT NULL,

    CONSTRAINT "CaseMeasurement_pkey" PRIMARY KEY ("caseId","component")
);

-- CreateTable
CREATE TABLE "Attempt" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "caseId" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),
    "diagnosisScore" INTEGER,
    "orderScore" INTEGER,
    "measurementScore" INTEGER,
    "partsScore" INTEGER,

    CONSTRAINT "Attempt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Step" (
    "id" TEXT NOT NULL,
    "attemptId" TEXT NOT NULL,
    "number" INTEGER NOT NULL,
    "type" "StepType" NOT NULL,
    "accepted" BOOLEAN NOT NULL,
    "component" "Component",
    "tool" "Tool",
    "valueMm" DOUBLE PRECISION,
    "diagnosis" "Diagnosis",
    "evidence" "Component"[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Step_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

-- CreateIndex
CREATE UNIQUE INDEX "Case_slug_key" ON "Case"("slug");

-- CreateIndex
CREATE INDEX "Attempt_studentId_caseId_idx" ON "Attempt"("studentId", "caseId");

-- CreateIndex
CREATE UNIQUE INDEX "Step_attemptId_number_key" ON "Step"("attemptId", "number");

-- AddForeignKey
ALTER TABLE "CaseMeasurement" ADD CONSTRAINT "CaseMeasurement_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Attempt" ADD CONSTRAINT "Attempt_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Attempt" ADD CONSTRAINT "Attempt_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Step" ADD CONSTRAINT "Step_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "Attempt"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Catatan langkah siswa hanya bisa ditambah.
CREATE FUNCTION reject_step_change() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'Catatan langkah hanya bisa ditambah';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER step_append_only
BEFORE UPDATE OR DELETE ON "Step"
FOR EACH ROW EXECUTE FUNCTION reject_step_change();
