import type { Diagnosis, Motor } from "../generated/prisma/enums.ts";
import type { AnswerKey } from "../lib/scoring.ts";

type Complaint = { title: string; complaint: string };
type ServiceCase = AnswerKey & Complaint & { slug: string; motor: Motor };

// BELUM DIVERIFIKASI: keluhan, part yang diganti, dan ukuran di bawah belum dicek ke buku servis.

/** Keluhan satu motor harus cocok untuk semua penyebabnya. Kalau tidak, jawabannya tertebak tanpa mengukur. */
const COMPLAINTS: Record<Motor, Complaint> = {
  MATIC: { title: "Rem depan bunyi", complaint: "Rem depan bunyi dan kurang pakem." },
  MANUAL: { title: "Rem kurang pakem", complaint: "Rem depan kurang pakem walau tuasnya ditekan kuat." },
  KOPLING: { title: "Tuas rem bergetar", complaint: "Rem depan kurang pakem dan tuasnya bergetar." },
};

const CAUSES = {
  PADS_WORN: { partsToReplace: ["INNER_PAD", "OUTER_PAD"], failedInspections: [] },
  PISTON_STUCK: { partsToReplace: ["PISTON", "PISTON_SEAL"], failedInspections: ["PISTON", "PISTON_SEAL"] },
  DISC_WORN: { partsToReplace: ["DISC"], failedInspections: [] },
  PISTON_SEAL_LEAK: { partsToReplace: ["PISTON_SEAL"], failedInspections: ["CALIPER_BODY", "PISTON_SEAL"] },
} satisfies Record<Diagnosis, Pick<AnswerKey, "partsToReplace" | "failedInspections">>;

/** Alat, batas, dan nilai tiap ukuran sama di semua kasus. Yang berbeda hanya ukuran sebenarnya. */
function measure(innerPadMm: number, outerPadMm: number, discMm: number): AnswerKey["measurements"] {
  return [
    { component: "INNER_PAD", correctTool: "VERNIER_CALIPER", actualMm: innerPadMm, limitMm: 1, points: 5 },
    { component: "OUTER_PAD", correctTool: "VERNIER_CALIPER", actualMm: outerPadMm, limitMm: 1, points: 5 },
    { component: "DISC", correctTool: "MICROMETER", actualMm: discMm, limitMm: 3, points: 10 },
  ];
}

function defineCase(
  slug: string,
  motor: Motor,
  correctDiagnosis: Diagnosis,
  measurements: AnswerKey["measurements"],
): ServiceCase {
  return { slug, motor, ...COMPLAINTS[motor], correctDiagnosis, ...CAUSES[correctDiagnosis], measurements };
}

/**
 * Slug yang sudah dipakai jangan diganti, karena pekerjaan siswa di basis data menunjuk ke kasusnya.
 * Cakram yang aus dibuat tipis di bawah batas 3 mm, supaya jangka sorong membacanya 3,0 dan ausnya
 * hanya terlihat dengan mikrometer.
 */
export const CASES: readonly ServiceCase[] = [
  defineCase("kampas-habis", "MATIC", "PADS_WORN", measure(0.7, 0.8, 3.42)),
  defineCase("matic-piston-macet", "MATIC", "PISTON_STUCK", measure(2.4, 1.7, 3.51)),
  defineCase("matic-cakram-aus", "MATIC", "DISC_WORN", measure(2.3, 2.2, 2.97)),
  defineCase("matic-seal-bocor", "MATIC", "PISTON_SEAL_LEAK", measure(2.5, 2.4, 3.45)),

  defineCase("piston-macet", "MANUAL", "PISTON_STUCK", measure(2.2, 1.6, 3.38)),
  defineCase("manual-kampas-habis", "MANUAL", "PADS_WORN", measure(0.9, 0.6, 3.36)),
  defineCase("manual-cakram-aus", "MANUAL", "DISC_WORN", measure(2.1, 2.3, 2.96)),
  defineCase("manual-seal-bocor", "MANUAL", "PISTON_SEAL_LEAK", measure(2.3, 2.1, 3.41)),

  defineCase("cakram-aus", "KOPLING", "DISC_WORN", measure(2.6, 2.5, 2.98)),
  defineCase("kopling-kampas-habis", "KOPLING", "PADS_WORN", measure(0.6, 0.9, 3.47)),
  defineCase("kopling-piston-macet", "KOPLING", "PISTON_STUCK", measure(2.5, 1.8, 3.44)),
  defineCase("kopling-seal-bocor", "KOPLING", "PISTON_SEAL_LEAK", measure(2.7, 2.6, 3.52)),
];
