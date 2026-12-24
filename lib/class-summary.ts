import "server-only";
import { ANSWER_KEY_FIELDS, readScore, SCORE_FIELDS, STEP_FIELDS } from "@/lib/attempts";
import { db } from "@/lib/db";
import { findMistakes, rankMistakes } from "@/lib/mistakes";
import { totalScore } from "@/lib/scoring";

/**
 * Yang dihitung hanya percobaan terakhir yang selesai, untuk tiap siswa di tiap kasus.
 * shortcut: semua siswa dianggap satu kelas, tambah tabel kelas kalau dipakai lebih dari satu kelas.
 */
export async function getClassSummary() {
  const [students, cases, finished, unfinished] = await Promise.all([
    db.user.findMany({
      where: { role: "STUDENT" },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    db.case.findMany({ orderBy: { title: "asc" }, select: { id: true, title: true, motor: true } }),
    db.attempt.findMany({
      where: { finishedAt: { not: null } },
      orderBy: { finishedAt: "desc" },
      distinct: ["studentId", "caseId"],
      select: {
        id: true,
        studentId: true,
        caseId: true,
        ...SCORE_FIELDS,
        case: { select: { title: true, ...ANSWER_KEY_FIELDS } },
        steps: { orderBy: { number: "asc" }, select: STEP_FIELDS },
      },
    }),
    db.attempt.findMany({
      where: { finishedAt: null },
      select: { id: true, studentId: true, caseId: true, _count: { select: { steps: true } } },
    }),
  ]);

  const graded = finished.map(({ id, studentId, caseId, case: serviceCase, steps, ...score }) => ({
    id,
    studentId,
    caseId,
    caseTitle: serviceCase.title,
    total: totalScore(readScore(score)),
    mistakes: findMistakes(steps, serviceCase),
  }));
  return { students, cases, graded, unfinished, mistakes: rankMistakes(graded) };
}
