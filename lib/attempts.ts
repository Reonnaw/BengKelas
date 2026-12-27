import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import type { Motor } from "@/generated/prisma/enums";
import { db } from "@/lib/db";
import { findVisiblePads } from "@/lib/brake";
import { pickCase } from "@/lib/pick-case";
import {
  judgeStep,
  replaySteps,
  type StepInput,
  type StepRecord,
  type Verdict,
} from "@/lib/practice";
import { type AnswerKey, calculateScore, findResult, type Score, totalScore } from "@/lib/scoring";

export const STEP_FIELDS = {
  number: true,
  type: true,
  accepted: true,
  component: true,
  tool: true,
  valueMm: true,
  readMm: true,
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
export type GradedAttempt = SavedScore & { case: AnswerKey & { motor: Motor }; steps: StepRecord[] };

export function readScore(attempt: SavedScore): Score {
  return {
    diagnosis: attempt.diagnosisScore ?? 0,
    order: attempt.orderScore ?? 0,
    measurement: attempt.measurementScore ?? 0,
    parts: attempt.partsScore ?? 0,
  };
}

/** Satu percobaan di riwayat siswa. Skornya kosong selama kasusnya belum selesai. */
export type AttemptSummary = { id: string; total: number | null };

const SUMMARY_FIELDS = { id: true, finishedAt: true, ...SCORE_FIELDS } as const;

function summarize(attempt: SavedScore & { id: string; finishedAt: Date | null }): AttemptSummary {
  return { id: attempt.id, total: attempt.finishedAt ? totalScore(readScore(attempt)) : null };
}

/** Semua percobaan siswa di satu motor, dari yang pertama. */
async function getHistory(studentId: string, motor: Motor) {
  const attempts = await db.attempt.findMany({
    where: { studentId, case: { motor } },
    orderBy: { startedAt: "asc" },
    select: SUMMARY_FIELDS,
  });
  return attempts.map(summarize);
}

/** Satu kasus untuk tiap motor, beserta semua percobaan siswa di motor itu. */
export async function getCasesWithHistory(studentId: string) {
  const [cases, attempts] = await Promise.all([
    db.case.findMany({
      distinct: ["motor"],
      orderBy: { motor: "asc" },
      select: { motor: true, complaint: true },
    }),
    db.attempt.findMany({
      where: { studentId },
      orderBy: { startedAt: "asc" },
      select: { case: { select: { motor: true } }, ...SUMMARY_FIELDS },
    }),
  ]);
  return cases.map((serviceCase) => ({
    ...serviceCase,
    history: attempts.filter((attempt) => attempt.case.motor === serviceCase.motor).map(summarize),
  }));
}

const CHOICE_FIELDS = { id: true, correctDiagnosis: true } as const;

/** Melanjutkan percobaan yang belum selesai, atau membuat yang baru. Kosong jika motornya tidak punya kasus. */
export function openAttempt(studentId: string, motor: Motor) {
  return db.$transaction(async (tx) => {
    // Kunci baris siswa supaya dua ketukan cepat tidak membuat dua percobaan.
    await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${studentId} FOR UPDATE`;

    const unfinished = await tx.attempt.findFirst({
      where: { studentId, finishedAt: null, case: { motor } },
      select: { id: true },
    });
    if (unfinished) return unfinished;

    const choices = await tx.case.findMany({ where: { motor }, select: CHOICE_FIELDS });
    const past = await tx.attempt.findMany({
      where: { studentId },
      orderBy: { startedAt: "desc" },
      select: { case: { select: CHOICE_FIELDS } },
    });
    const picked = pickCase(choices, past.map((attempt) => attempt.case));
    return picked
      ? tx.attempt.create({ data: { studentId, caseId: picked.id }, select: { id: true } })
      : null;
  });
}

/** Yang dikirim ke browser hanya batas servis dan tebal kampas yang terlihat, bukan ukuran sebenarnya. */
export async function getAttempt(studentId: string, attemptId: string) {
  const attempt = await db.attempt.findFirst({
    where: { id: attemptId, studentId },
    select: {
      id: true,
      finishedAt: true,
      case: {
        select: {
          motor: true,
          complaint: true,
          measurements: { select: { component: true, limitMm: true, actualMm: true } },
        },
      },
      steps: { orderBy: { number: "asc" }, select: STEP_FIELDS },
    },
  });
  if (!attempt) return null;

  const { case: serviceCase, ...rest } = attempt;
  const { measurements, ...complaint } = serviceCase;
  return {
    ...rest,
    ...complaint,
    limits: measurements.map(({ component, limitMm }) => ({ component, limitMm })),
    pads: findVisiblePads(measurements),
  };
}

/** Memuat kunci jawaban, jadi hanya mengembalikan percobaan yang sudah selesai. */
export async function getFinishedAttempt(studentId: string, attemptId: string) {
  const attempt = await db.attempt.findFirst({
    where: { id: attemptId, studentId, finishedAt: { not: null } },
    select: {
      ...SCORE_FIELDS,
      case: { select: { title: true, motor: true, ...ANSWER_KEY_FIELDS } },
      steps: { orderBy: { number: "asc" }, select: STEP_FIELDS },
    },
  });
  if (!attempt) return null;

  const history = await getHistory(studentId, attempt.case.motor);
  return { ...attempt, history: history.filter(({ total }) => total !== null) };
}

/** Untuk guru: percobaan siswa di kelas yang diajarnya, termasuk yang belum selesai. */
export async function getAttemptForReview(teacherId: string, attemptId: string) {
  const attempt = await db.attempt.findFirst({
    where: { id: attemptId, student: { classroom: { teachers: { some: { id: teacherId } } } } },
    select: {
      id: true,
      studentId: true,
      startedAt: true,
      finishedAt: true,
      ...SCORE_FIELDS,
      student: { select: { name: true, classroomId: true } },
      case: { select: { title: true, motor: true, ...ANSWER_KEY_FIELDS } },
      steps: { orderBy: { number: "asc" }, select: STEP_FIELDS },
    },
  });
  return attempt && { ...attempt, history: await getHistory(attempt.studentId, attempt.case.motor) };
}

/** `steps` selalu catatan terbaru dari server, supaya layar siswa tidak tertinggal. */
export type StepResult =
  | { status: Verdict["status"]; message: string | null; steps: StepRecord[] }
  /** Alatnya sudah menempel. Belum dicatat sampai siswa mengirim angka yang dibacanya. */
  | { status: "reading"; valueMm: number }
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

    // Langkah lain tidak butuh kunci jawaban, jadi tidak perlu menunggu basis data membacanya.
    const isCheck = input.type === "MEASURE" || input.type === "INSPECT";
    const result = isCheck ? findResult(input, await getAnswerKey(tx, attempt.caseId)) : {};
    if (!result) {
      return { status: "ignored", message: "Komponen ini tidak diukur di kasus ini.", steps };
    }
    const isUnread = verdict.status === "accepted" && input.type === "MEASURE" && input.readMm === null;
    if (isUnread && result.valueMm !== undefined) return { status: "reading", valueMm: result.valueMm };

    const step = await tx.step.create({
      data: {
        attemptId,
        number: steps.length + 1,
        accepted: verdict.status === "accepted",
        ...(verdict.status === "accepted" && result),
        ...input,
      },
      select: STEP_FIELDS,
    });
    const allSteps = [...steps, step];
    if (input.type === "FINISH") await saveScore(tx, attemptId, attempt.caseId, allSteps);

    return { status: verdict.status, message, steps: allSteps };
  });
}

function getAnswerKey(tx: Prisma.TransactionClient, caseId: string) {
  return tx.case.findUniqueOrThrow({ where: { id: caseId }, select: ANSWER_KEY_FIELDS });
}

/** Skor disimpan saat selesai, supaya tidak berubah jika kunci jawaban diperbarui. */
async function saveScore(
  tx: Prisma.TransactionClient,
  attemptId: string,
  caseId: string,
  steps: StepRecord[],
) {
  const score = calculateScore(steps, await getAnswerKey(tx, caseId));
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
