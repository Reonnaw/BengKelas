import assert from "node:assert/strict";
import { test } from "node:test";
import type { Component, Diagnosis, StepType, Tool } from "../generated/prisma/enums.ts";
import type { StepInput, StepRecord } from "./practice.ts";
import { type AnswerKey, calculateScore, findResult, MAX_SCORE, totalScore } from "./scoring.ts";

const wornPads: AnswerKey = {
  correctDiagnosis: "PADS_WORN",
  partsToReplace: ["INNER_PAD", "OUTER_PAD"],
  failedInspections: [],
  measurements: [
    { component: "INNER_PAD", correctTool: "VERNIER_CALIPER", actualMm: 0.7, limitMm: 1, points: 5 },
    { component: "OUTER_PAD", correctTool: "VERNIER_CALIPER", actualMm: 0.8, limitMm: 1, points: 5 },
    { component: "DISC", correctTool: "MICROMETER", actualMm: 3.42, limitMm: 3, points: 10 },
  ],
};

function step(type: StepType, fields: Partial<StepRecord> = {}): StepRecord {
  return {
    number: 0,
    type,
    accepted: true,
    component: null,
    tool: null,
    valueMm: null,
    readMm: null,
    isFaulty: null,
    diagnosis: null,
    evidence: [],
    ...fields,
  };
}

const measure = (component: Component, tool: Tool) => step("MEASURE", { component, tool, valueMm: 1 });
const diagnose = (diagnosis: Diagnosis, ...evidence: Component[]) => step("DIAGNOSE", { diagnosis, evidence });
const replace = (component: Component) => step("REPLACE", { component });
const rejectedStep = step("REMOVE", { component: "PISTON", accepted: false });

const perfectSteps = [
  measure("INNER_PAD", "VERNIER_CALIPER"),
  measure("OUTER_PAD", "VERNIER_CALIPER"),
  measure("DISC", "MICROMETER"),
  diagnose("PADS_WORN", "INNER_PAD", "OUTER_PAD"),
  replace("INNER_PAD"),
  replace("OUTER_PAD"),
];

test("temuan siswa sesuai dengan keadaan part di kasusnya", () => {
  const result = (input: StepInput) => findResult(input, { ...wornPads, failedInspections: ["PISTON"] });
  assert.deepEqual(result({ type: "INSPECT", component: "PISTON" }), { isFaulty: true });
  assert.deepEqual(result({ type: "INSPECT", component: "PISTON_SEAL" }), { isFaulty: false });
  assert.deepEqual(result({ type: "MEASURE", component: "DISC", tool: "VERNIER_CALIPER", readMm: null }), { valueMm: 3.4 });
  assert.equal(result({ type: "MEASURE", component: "PISTON", tool: "MICROMETER", readMm: null }), null);
});

test("pekerjaan tanpa kesalahan mendapat 100", () => {
  const score = calculateScore(perfectSteps, wornPads);
  assert.deepEqual(score, MAX_SCORE);
  assert.equal(totalScore(score), 100);
});

test("tanpa langkah apa pun hanya nilai urutan yang utuh", () => {
  assert.deepEqual(calculateScore([], wornPads), { diagnosis: 0, order: 25, measurement: 0, parts: 0 });
});

test("diagnosis: penyebab dan bukti dinilai terpisah", () => {
  const score = (...args: Parameters<typeof diagnose>) =>
    calculateScore([diagnose(...args)], wornPads).diagnosis;
  assert.equal(score("PADS_WORN", "INNER_PAD"), 32);
  assert.equal(score("PADS_WORN", "INNER_PAD", "OUTER_PAD", "DISC"), 32);
  assert.equal(score("PADS_WORN", "DISC"), 24);
  assert.equal(score("DISC_WORN", "INNER_PAD", "OUTER_PAD"), 16);
  assert.equal(score("DISC_WORN", "DISC"), 0);
});

test("diagnosis: hasil periksa dengan tangan dihitung sebagai bukti", () => {
  const stuckPiston: AnswerKey = {
    ...wornPads,
    correctDiagnosis: "PISTON_STUCK",
    failedInspections: ["PISTON", "PISTON_SEAL"],
    measurements: [{ component: "DISC", correctTool: "MICROMETER", actualMm: 3.42, limitMm: 3, points: 20 }],
  };
  const score = (...evidence: Component[]) =>
    calculateScore([diagnose("PISTON_STUCK", ...evidence)], stuckPiston).diagnosis;
  assert.equal(score("PISTON", "PISTON_SEAL"), MAX_SCORE.diagnosis);
  assert.equal(score("PISTON"), 32);
  assert.equal(score("DISC"), 24);
});

test("urutan: berkurang 5 tiap langkah ditolak dan tidak pernah negatif", () => {
  const score = (count: number) =>
    calculateScore(Array.from({ length: count }, () => rejectedStep), wornPads).order;
  assert.equal(score(1), 20);
  assert.equal(score(5), 0);
  assert.equal(score(9), 0);
});

test("pengukuran: alat harus benar dan yang terakhir yang dihitung", () => {
  const score = (...steps: StepRecord[]) => calculateScore(steps, wornPads).measurement;
  assert.equal(score(measure("DISC", "VERNIER_CALIPER")), 0);
  assert.equal(score(measure("DISC", "VERNIER_CALIPER"), measure("DISC", "MICROMETER")), 10);
  assert.equal(score(measure("DISC", "MICROMETER"), measure("DISC", "VERNIER_CALIPER")), 0);
});

test("pengukuran: skala yang salah dibaca tidak dinilai, kecuali meleset satu garis", () => {
  const score = (tool: Tool, valueMm: number, readMm: number) =>
    calculateScore([step("MEASURE", { component: "DISC", tool, valueMm, readMm })], wornPads).measurement;
  assert.equal(score("MICROMETER", 3.42, 3.42), 10);
  assert.equal(score("MICROMETER", 3.42, 3.41), 10);
  assert.equal(score("MICROMETER", 3.42, 3.44), 0);
  assert.equal(score("MICROMETER", 3.42, 3.92), 0);
});

test("part: kurang dan berlebih sama-sama mengurangi nilai", () => {
  const score = (...parts: Component[]) => calculateScore(parts.map(replace), wornPads).parts;
  assert.equal(score("INNER_PAD"), 10);
  assert.equal(score("INNER_PAD", "OUTER_PAD", "DISC"), 10);
  assert.equal(score("DISC"), 0);
  assert.equal(score(), 0);
});
