import "server-only";
import { db } from "@/lib/db";
import {
  judgeStep,
  replaySteps,
  type StepInput,
  type StepRecord,
  type Verdict,
} from "@/lib/practice";

const STEP_FIELDS = { number: true, type: true, accepted: true, component: true } as const;

export function getCasesWithAttempts(studentId: string) {
  return db.case.findMany({
    orderBy: { title: "asc" },
    select: {
      id: true,
      title: true,
      complaint: true,
      attempts: {
        where: { studentId },
        orderBy: { startedAt: "desc" },
        take: 1,
        select: { id: true, finishedAt: true },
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
      case: { select: { title: true, complaint: true } },
      steps: { orderBy: { number: "asc" }, select: STEP_FIELDS },
    },
  });
}

/** `steps` selalu catatan terbaru dari server, supaya layar siswa tidak tertinggal. */
export type StepResult =
  | { status: Verdict["status"]; message: string | null; steps: StepRecord[] }
  | { status: "failed"; message: string };

export function recordStep(studentId: string, attemptId: string, input: StepInput) {
  return db.$transaction(async (tx): Promise<StepResult> => {
    // Kunci baris percobaan supaya dua langkah bersamaan tidak memakai nomor yang sama.
    const openAttempts = await tx.$queryRaw<{ id: string }[]>`
      SELECT id FROM "Attempt"
      WHERE id = ${attemptId} AND "studentId" = ${studentId} AND "finishedAt" IS NULL
      FOR UPDATE`;
    if (openAttempts.length === 0) {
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

    const step = await tx.step.create({
      data: {
        attemptId,
        number: steps.length + 1,
        accepted: verdict.status === "accepted",
        ...input,
      },
      select: STEP_FIELDS,
    });
    return { status: verdict.status, message, steps: [...steps, step] };
  });
}
