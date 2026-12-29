import type { Component, Diagnosis, Tool } from "../generated/prisma/enums.ts";
import { describeInspection, formatMm, isReadCorrectly, readWithTool } from "./brake.ts";
import { replaySteps, type StepInput, type StepRecord } from "./practice.ts";

export type AnswerKey = {
  correctDiagnosis: Diagnosis;
  partsToReplace: Component[];
  failedInspections: Component[];
  measurements: {
    component: Component;
    correctTool: Tool;
    actualMm: number;
    limitMm: number;
    points: number;
  }[];
};

export type Score = { diagnosis: number; order: number; measurement: number; parts: number };

const CAUSE_POINTS = 24;
const EVIDENCE_POINTS = 16;
const WRONG_EVIDENCE_PENALTY = 8;
const REJECTED_STEP_PENALTY = 5;
const WRONG_PART_PENALTY = 5;

/** Nilai maksimal pengukuran sama dengan jumlah `points` semua ukuran di kasus, yaitu 20. */
export const MAX_SCORE: Score = {
  diagnosis: CAUSE_POINTS + EVIDENCE_POINTS,
  order: 25,
  measurement: 20,
  parts: 15,
};

export const SCORE_LABELS: Record<keyof Score, string> = {
  diagnosis: "Diagnosis",
  order: "Urutan kerja",
  measurement: "Pengukuran",
  parts: "Ketepatan part",
};

export function calculateScore(steps: readonly StepRecord[], key: AnswerKey): Score {
  return {
    diagnosis: scoreDiagnosis(steps, key),
    order: scoreOrder(steps),
    measurement: scoreMeasurement(steps, key),
    parts: scoreParts(steps, key),
  };
}

export function totalScore({ diagnosis, order, measurement, parts }: Score) {
  return diagnosis + order + measurement + parts;
}

/** Temuan siswa setelah mengukur atau memeriksa. `null` berarti komponennya tidak diukur di kasus ini. */
export function findResult(input: StepInput, { measurements, failedInspections }: AnswerKey) {
  if (input.type === "INSPECT") return { isFaulty: failedInspections.includes(input.component) };
  if (input.type !== "MEASURE") return {};
  const measurement = measurements.find(({ component }) => component === input.component);
  return measurement ? { valueMm: readWithTool(input.tool, measurement.actualMm) } : null;
}

/** Temuan yang membuktikan kerusakan: ukurannya di bawah batas, atau hasil periksanya buruk. */
export function findProof({ measurements, failedInspections }: AnswerKey) {
  const worn = measurements.filter(({ actualMm, limitMm }) => actualMm < limitMm);
  return [...worn.map(({ component }) => component), ...failedInspections];
}

/** Tanda rusak satu part di kasus ini. Kosong kalau part-nya masih bagus. */
export function describeFault(component: Component, key: AnswerKey) {
  if (!findProof(key).includes(component)) return "";
  const measurement = key.measurements.find((other) => other.component === component);
  if (!measurement) return describeInspection(component, true);
  const { actualMm, limitMm, correctTool } = measurement;
  return `tebalnya ${formatMm(actualMm, correctTool)}, di bawah batas ${formatMm(limitMm, correctTool)}`;
}

function scoreDiagnosis(steps: readonly StepRecord[], key: AnswerKey) {
  const { diagnosis, evidence } = replaySteps(steps);
  const proof = findProof(key);
  const correctCount = evidence.filter((item) => proof.includes(item)).length;
  const wrongCount = evidence.length - correctCount;
  const earned = proof.length === 0 ? 0 : (EVIDENCE_POINTS * correctCount) / proof.length;

  const causePoints = diagnosis === key.correctDiagnosis ? CAUSE_POINTS : 0;
  return causePoints + Math.max(0, Math.round(earned) - wrongCount * WRONG_EVIDENCE_PENALTY);
}

function scoreOrder(steps: readonly StepRecord[]) {
  const rejectedCount = steps.filter(({ accepted }) => !accepted).length;
  return Math.max(0, MAX_SCORE.order - rejectedCount * REJECTED_STEP_PENALTY);
}

/** Yang dinilai adalah pengukuran terakhir tiap komponen: alatnya harus tepat dan skalanya terbaca benar. */
function scoreMeasurement(steps: readonly StepRecord[], key: AnswerKey) {
  const { readings } = replaySteps(steps);
  return key.measurements
    .filter(({ component, correctTool }) => {
      const reading = readings.get(component);
      return reading?.tool === correctTool && isReadCorrectly(reading);
    })
    .reduce((sum, { points }) => sum + points, 0);
}

function scoreParts(steps: readonly StepRecord[], key: AnswerKey) {
  const { replaced } = replaySteps(steps);
  if (replaced.size === 0) return 0;

  const missingCount = key.partsToReplace.filter((part) => !replaced.has(part)).length;
  const extraCount = [...replaced].filter((part) => !key.partsToReplace.includes(part)).length;
  return Math.max(0, MAX_SCORE.parts - (missingCount + extraCount) * WRONG_PART_PENALTY);
}
