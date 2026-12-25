import "server-only";
import type { Motor } from "@/generated/prisma/enums";
import { ANSWER_KEY_FIELDS, readScore, SCORE_FIELDS, STEP_FIELDS } from "@/lib/attempts";
import { db } from "@/lib/db";
import { findMistakes, rankMistakes } from "@/lib/mistakes";
import { totalScore } from "@/lib/scoring";

/**
 * Yang dihitung hanya percobaan terakhir yang selesai, untuk tiap siswa di tiap motor.
 * shortcut: semua siswa dianggap satu kelas, tambah tabel kelas kalau dipakai lebih dari satu kelas.
 */
export async function getClassSummary() {
  const [students, cases, finished, started] = await Promise.all([
    db.user.findMany({
      where: { role: "STUDENT" },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    db.case.findMany({
      distinct: ["motor"],
      orderBy: { motor: "asc" },
      select: { motor: true, title: true },
    }),
    db.attempt.findMany({
      where: { finishedAt: { not: null } },
      orderBy: { finishedAt: "desc" },
      distinct: ["studentId", "caseId"],
      select: {
        id: true,
        studentId: true,
        ...SCORE_FIELDS,
        case: { select: { title: true, motor: true, ...ANSWER_KEY_FIELDS } },
        steps: { orderBy: { number: "asc" }, select: STEP_FIELDS },
      },
    }),
    db.attempt.findMany({
      where: { finishedAt: null },
      select: {
        id: true,
        studentId: true,
        case: { select: { motor: true } },
        _count: { select: { steps: true } },
      },
    }),
  ]);

  // Urutannya dari yang terbaru, jadi yang pertama ditemukan adalah percobaan terakhir di motor itu.
  const latest = finished.filter((attempt, i) => i === finished.findIndex((other) => isSameWork(attempt, other)));
  const graded = latest.map(({ id, studentId, case: serviceCase, steps, ...score }) => ({
    id,
    studentId,
    motor: serviceCase.motor,
    caseTitle: serviceCase.title,
    total: totalScore(readScore(score)),
    mistakes: findMistakes(steps, serviceCase),
  }));
  const unfinished = started.map(({ id, studentId, case: { motor }, _count }) => {
    return { id, studentId, motor, stepCount: _count.steps };
  });
  return { students, cases, graded, unfinished, mistakes: rankMistakes(graded) };
}

type Work = { studentId: string; case: { motor: Motor } };

function isSameWork(a: Work, b: Work) {
  return a.studentId === b.studentId && a.case.motor === b.case.motor;
}
