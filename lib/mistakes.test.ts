import assert from "node:assert/strict";
import { test } from "node:test";
import { CASES } from "../prisma/cases.ts";
import { findMistakes, rankMistakes } from "./mistakes.ts";
import type { StepRecord } from "./practice.ts";

const stuckPiston = CASES.find(({ slug }) => slug === "piston-macet")!;

function step(type: StepRecord["type"], fields: Partial<StepRecord>): StepRecord {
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

const measurePads = [
  step("MEASURE", { component: "INNER_PAD", tool: "VERNIER_CALIPER", valueMm: 2.2 }),
  step("MEASURE", { component: "OUTER_PAD", tool: "VERNIER_CALIPER", valueMm: 1.6 }),
];
const measureDisc = step("MEASURE", { component: "DISC", tool: "MICROMETER", valueMm: 3.38 });
const labelsOf = (steps: StepRecord[]) => findMistakes(steps, stuckPiston).map(({ label }) => label);

test("pekerjaan tanpa kesalahan tidak punya catatan", () => {
  const steps = [
    ...measurePads,
    measureDisc,
    step("DIAGNOSE", { diagnosis: "PISTON_STUCK", evidence: ["PISTON", "PISTON_SEAL"] }),
    step("REPLACE", { component: "PISTON" }),
    step("REPLACE", { component: "PISTON_SEAL" }),
  ];
  assert.deepEqual(labelsOf(steps), []);
});

test("diagnosis yang salah hanya dicatat sekali, tanpa akibatnya", () => {
  const steps = [
    ...measurePads,
    measureDisc,
    step("DIAGNOSE", { diagnosis: "PADS_WORN", evidence: ["OUTER_PAD"] }),
    step("REPLACE", { component: "OUTER_PAD" }),
  ];
  assert.deepEqual(labelsOf(steps), ["Piston macet dikira kampas habis"]);
});

test("urutan, alat, bukti, dan part yang salah dicatat masing-masing", () => {
  const rejected = step("REMOVE", { component: "PISTON", accepted: false });
  const steps = [
    rejected,
    rejected,
    measurePads[0],
    step("MEASURE", { component: "DISC", tool: "VERNIER_CALIPER", valueMm: 3.4 }),
    step("DIAGNOSE", { diagnosis: "PISTON_STUCK", evidence: ["PISTON", "INNER_PAD"] }),
    step("REPLACE", { component: "PISTON" }),
    step("REPLACE", { component: "INNER_PAD" }),
  ];
  assert.deepEqual(labelsOf(steps), [
    "Lepas piston sebelum waktunya",
    "Kampas luar tidak diukur",
    "Cakram diukur dengan jangka sorong, bukan mikrometer",
    "Kampas dalam dijadikan bukti, padahal masih bagus",
    "Seal piston rusak, tetapi tidak dijadikan bukti",
    "Kampas dalam diganti, padahal masih bagus",
    "Seal piston rusak, tetapi tidak diganti",
  ]);
});

test("skala yang salah dibaca dicatat sebagai kesalahan mengukur", () => {
  const misread = { ...measureDisc, readMm: 3.88 };
  const labels = labelsOf([...measurePads, misread]);
  assert.ok(labels.includes("Cakram salah dibaca di mikrometer"));
});

test("peringkat menghitung siswa, bukan banyaknya percobaan", () => {
  const rare = { aspect: "order", label: "Lepas cakram sebelum waktunya" } as const;
  const common = { aspect: "measurement", label: "Cakram tidak diukur" } as const;
  const ranking = rankMistakes([
    { studentId: "andi", mistakes: [rare, common] },
    { studentId: "andi", mistakes: [rare] },
    { studentId: "andi", mistakes: [rare] },
    { studentId: "budi", mistakes: [common] },
  ]);
  assert.deepEqual(
    ranking.map(({ label, studentCount, attempts }) => [label, studentCount, attempts.length]),
    [
      ["Cakram tidak diukur", 2, 2],
      ["Lepas cakram sebelum waktunya", 1, 3],
    ],
  );
});
