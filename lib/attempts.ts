import "server-only";
import { db } from "@/lib/db";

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
    select: { id: true, finishedAt: true, case: { select: { title: true, complaint: true } } },
  });
}
