import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { readWithTool } from "@/lib/brake";
import { db } from "@/lib/db";
import {
  judgeStep,
  replaySteps,
  type StepInput,
  type StepRecord,
  type Verdict,
} from "@/lib/practice";
import { type AnswerKey, calculateScore, type Score } from "@/lib/scoring";

export const STEP_FIELDS = {
  number: true,
  type: true,
  accepted: true,
  component: true,
  tool: true,
  valueMm: true,
  isFaulty: true,
  diagnosis: true,
  evidence: true,
} as const;

export const ANSWER_KEY_FIELDS = {
  correctDiagnosis: true,
  partsToReplace: true,
  failedInspections: true,
  measurements: true,
} as const;

export const SCORE_FIELDS = {
  diagnosisScore: true,
  orderScore: true,
  measurementScore: true,
  partsScore: true,
} as const;

type SavedScore = Record<keyof typeof SCORE_FIELDS, number | null>;

/** Percobaan yang sudah selesai, beserta kunci jawabannya. */
export type GradedAttempt = SavedScore & { case: AnswerKey; steps: StepRecord[] };

export function readScore(attempt: SavedScore): Score {
  return {
    diagnosis: attempt.diagnosisScore ?? 0,
    order: attempt.orderScore ?? 0,
    measurement: attempt.measurementScore ?? 0,
    parts: attempt.partsScore ?? 0,
  };
}

export function getCasesWithAttempts(studentId: string) {
  return db.case.findMany({
    orderBy: { title: "asc" },
    select: {
      id: true,
      motor: true,
      complaint: true,
      attempts: {
        where: { studentId },
        orderBy: { startedAt: "desc" },
        take: 1,
        select: { id: true, finishedAt: true, ...SCORE_FIELDS },
      },
    },
  });
}

/** Melanjutkan percobaan yang belum selesai, atau membuat yang baru. */
export function openAttempt(studentId: string, caseId: string) {
  return db.$transaction(async (tx) => {
    // Kunci baris siswa supaya dua ketukan cepat tidak membuat dua percobaan.
    await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${studentId} FOR UPDATE`;

    const unfinished = await tx.attempt.findFirst({
      where: { studentId, caseId, finishedAt: null },
      select: { id: true },
    });
    return unfinished ?? tx.attempt.create({ data: { studentId, caseId }, select: { id: true } });
  });
}

export function getAttempt(studentId: string, attemptId: string) {
  return db.attempt.findFirst({
    where: { id: attemptId, studentId },
    select: {
      id: true,
      finishedAt: true,
      case: {
        select: {
          motor: true,
          complaint: true,
          // Hanya batas servis. Ukuran sebenarnya dan alat yang benar tidak boleh sampai ke browser.
          measurements: { select: { component: true, limitMm: true } },
        },
      },
      steps: { orderBy: { number: "asc" }, select: STEP_FIELDS },
    },
  });
}

/** Memuat kunci jawaban, jadi hanya mengembalikan percobaan yang sudah selesai. */
export function getFinishedAttempt(studentId: string, attemptId: string) {
  return db.attempt.findFirst({
    where: { id: attemptId, studentId, finishedAt: { not: null } },
    select: {
      ...SCORE_FIELDS,
      case: { select: { title: true, ...ANSWER_KEY_FIELDS } },
      steps: { orderBy: { number: "asc" }, select: STEP_FIELDS },
    },
  });
}

/** Untuk guru: percobaan siswa mana pun, termasuk yang belum selesai. */
export async function getAttemptForReview(attemptId: string) {
  const attempt = await db.attempt.findUnique({
    where: { id: attemptId },
    select: {
      id: true,
      studentId: true,
      caseId: true,
      startedAt: true,
      finishedAt: true,
      ...SCORE_FIELDS,
      student: { select: { name: true } },
      case: { select: { title: true, motor: true, ...ANSWER_KEY_FIELDS } },
      steps: { orderBy: { number: "asc" }, select: STEP_FIELDS },
    },
  });
  if (!attempt) return null;

  const { studentId, caseId } = attempt;
  const allAttempts = await db.attempt.findMany({
    where: { studentId, caseId },
    orderBy: { startedAt: "asc" },
    select: { id: true },
  });
  return { ...attempt, allAttempts };
}

/** `steps` selalu catatan terbaru dari server, supaya layar siswa tidak tertinggal. */
export type StepResult =
  | { status: Verdict["status"]; message: string | null; steps: StepRecord[] }
  | { status: "failed"; message: string };

export function recordStep(studentId: string, attemptId: string, input: StepInput) {
  return db.$transaction(async (tx): Promise<StepResult> => {
    // Kunci baris percobaan supaya dua langkah bersamaan tidak memakai nomor yang sama.
    const [attempt] = await tx.$queryRaw<{ caseId: string }[]>`
      SELECT "caseId" FROM "Attempt"
      WHERE id = ${attemptId} AND "studentId" = ${studentId} AND "finishedAt" IS NULL
      FOR UPDATE`;
    if (!attempt) {
      return { status: "failed", message: "Kasus ini sudah selesai. Buka lagi dari daftar kasus." };
    }

    const steps = await tx.step.findMany({
      where: { attemptId },
      orderBy: { number: "asc" },
      select: STEP_FIELDS,
    });
    const verdict = judgeStep(replaySteps(steps), input);
    const message = verdict.status === "accepted" ? null : verdict.reason;
    if (verdict.status === "ignored") return { status: verdict.status, message, steps };

    let valueMm: number | null = null;
    if (input.type === "MEASURE") {
      const measurement = await tx.caseMeasurement.findUnique({
        where: { caseId_component: { caseId: attempt.caseId, component: input.component } },
      });
      if (!measurement) {
        return { status: "ignored", message: "Komponen ini tidak diukur di kasus ini.", steps };
      }
      if (verdict.status === "accepted") valueMm = readWithTool(input.tool, measurement.actualMm);
    }

    let isFaulty: boolean | null = null;
    if (input.type === "INSPECT" && verdict.status === "accepted") {
      const { failedInspections } = await tx.case.findUniqueOrThrow({
        where: { id: attempt.caseId },
        select: { failedInspections: true },
      });
      isFaulty = failedInspections.includes(input.component);
    }

    const step = await tx.step.create({
      data: {
        attemptId,
        number: steps.length + 1,
        accepted: verdict.status === "accepted",
        valueMm,
        isFaulty,
        ...input,
      },
      select: STEP_FIELDS,
    });
    const allSteps = [...steps, step];
    if (input.type === "FINISH") await saveScore(tx, attemptId, attempt.caseId, allSteps);

    return { status: verdict.status, message, steps: allSteps };
  });
}

/** Skor disimpan saat selesai, supaya tidak berubah jika kunci jawaban diperbarui. */
async function saveScore(
  tx: Prisma.TransactionClient,
  attemptId: string,
  caseId: string,
  steps: StepRecord[],
) {
  const answerKey = await tx.case.findUniqueOrThrow({
    where: { id: caseId },
    select: ANSWER_KEY_FIELDS,
  });
  const score = calculateScore(steps, answerKey);
  await tx.attempt.update({
    where: { id: attemptId },
    data: {
      finishedAt: new Date(),
      diagnosisScore: score.diagnosis,
      orderScore: score.order,
      measurementScore: score.measurement,
      partsScore: score.parts,
    },
  });
}
