import assert from "node:assert/strict";
import { test } from "node:test";
import { CASES } from "../prisma/cases.ts";
import type { StepRecord } from "./practice.ts";
import { calculateScore, findProof, MAX_SCORE } from "./scoring.ts";

const EMPTY_STEP = {
  number: 0,
  accepted: true,
  component: null,
  tool: null,
  valueMm: null,
  isFaulty: null,
  diagnosis: null,
  evidence: [],
};

for (const serviceCase of CASES) {
  test(`kasus ${serviceCase.slug} bisa mencapai skor penuh`, () => {
    const steps: StepRecord[] = [
      ...serviceCase.measurements.map(({ component, correctTool, actualMm }): StepRecord => {
        return { ...EMPTY_STEP, type: "MEASURE", component, tool: correctTool, valueMm: actualMm };
      }),
      { ...EMPTY_STEP, type: "DIAGNOSE", diagnosis: serviceCase.correctDiagnosis, evidence: findProof(serviceCase) },
      ...serviceCase.partsToReplace.map((component): StepRecord => {
        return { ...EMPTY_STEP, type: "REPLACE", component };
      }),
    ];
    assert.deepEqual(calculateScore(steps, serviceCase), MAX_SCORE);
  });
}

test("part yang harus diganti selalu yang terbukti rusak", () => {
  for (const serviceCase of CASES) {
    assert.deepEqual(serviceCase.partsToReplace, findProof(serviceCase));
  }
});
