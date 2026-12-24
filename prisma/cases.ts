import type { Motor } from "../generated/prisma/enums.ts";
import type { AnswerKey } from "../lib/scoring.ts";

type ServiceCase = AnswerKey & { slug: string; motor: Motor; title: string; complaint: string };

/** Alat, batas, dan nilai tiap ukuran sama di semua kasus. Yang berbeda hanya ukuran sebenarnya. */
function measure(innerPadMm: number, outerPadMm: number, discMm: number): AnswerKey["measurements"] {
  return [
    { component: "INNER_PAD", correctTool: "VERNIER_CALIPER", actualMm: innerPadMm, limitMm: 1, points: 5 },
    { component: "OUTER_PAD", correctTool: "VERNIER_CALIPER", actualMm: outerPadMm, limitMm: 1, points: 5 },
    { component: "DISC", correctTool: "MICROMETER", actualMm: discMm, limitMm: 3, points: 10 },
  ];
}

// BELUM DIVERIFIKASI: ukuran dan gejala di bawah belum dicek ke buku servis.
/** Keluhannya sengaja mirip, supaya penyebabnya hanya bisa ditemukan dengan mengukur dan memeriksa. */
export const CASES: readonly ServiceCase[] = [
  {
    slug: "kampas-habis",
    motor: "MATIC",
    title: "Rem depan bunyi",
    complaint: "Rem depan bunyi dan kurang pakem.",
    correctDiagnosis: "PADS_WORN",
    partsToReplace: ["INNER_PAD", "OUTER_PAD"],
    failedInspections: [],
    measurements: measure(0.7, 0.8, 3.42),
  },
  {
    slug: "piston-macet",
    motor: "MANUAL",
    title: "Rem depan seret",
    complaint: "Rem depan kurang pakem dan rodanya seret.",
    correctDiagnosis: "PISTON_STUCK",
    partsToReplace: ["PISTON", "PISTON_SEAL"],
    failedInspections: ["PISTON", "PISTON_SEAL"],
    measurements: measure(2.2, 1.6, 3.38),
  },
  {
    slug: "cakram-aus",
    motor: "KOPLING",
    title: "Tuas rem bergetar",
    complaint: "Rem depan kurang pakem dan tuasnya bergetar.",
    correctDiagnosis: "DISC_WORN",
    partsToReplace: ["DISC"],
    failedInspections: [],
    measurements: measure(2.6, 2.5, 2.86),
  },
];
