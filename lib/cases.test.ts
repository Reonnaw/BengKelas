import assert from "node:assert/strict";
import { test } from "node:test";
import { Motor } from "../generated/prisma/enums.ts";
import { CASES } from "../prisma/cases.ts";
import { readWithTool } from "./brake.ts";
import type { StepRecord } from "./practice.ts";
import { calculateScore, describeFault, findProof, MAX_SCORE } from "./scoring.ts";

const EMPTY_STEP = {
  number: 0,
  accepted: true,
  component: null,
  tool: null,
  valueMm: null,
  readMm: null,
  isFaulty: null,
  diagnosis: null,
  evidence: [],
};

for (const serviceCase of CASES) {
  test(`kasus ${serviceCase.slug} bisa mencapai skor penuh`, () => {
    const steps: StepRecord[] = [
      ...serviceCase.measurements.map(({ component, correctTool, actualMm }): StepRecord => {
        return { ...EMPTY_STEP, type: "MEASURE", component, tool: correctTool, valueMm: actualMm, readMm: actualMm };
      }),
      { ...EMPTY_STEP, type: "DIAGNOSE", diagnosis: serviceCase.correctDiagnosis, evidence: findProof(serviceCase) },
      ...serviceCase.partsToReplace.map((component): StepRecord => {
        return { ...EMPTY_STEP, type: "REPLACE", component };
      }),
    ];
    assert.deepEqual(calculateScore(steps, serviceCase), MAX_SCORE);
  });
}

test("setiap part yang harus diganti punya tanda rusak", () => {
  for (const serviceCase of CASES) {
    for (const part of serviceCase.partsToReplace) {
      assert.notEqual(describeFault(part, serviceCase), "", `${serviceCase.slug}: ${part}`);
    }
  }
  const [padsCase] = CASES;
  assert.equal(describeFault("INNER_PAD", padsCase), "tebalnya 0,7 mm, di bawah batas 1,0 mm");
  assert.equal(describeFault("DISC", padsCase), "");
});

test("kasus di satu motor punya keluhan yang sama dan penyebab yang berbeda", () => {
  for (const motor of Object.values(Motor)) {
    const cases = CASES.filter((serviceCase) => serviceCase.motor === motor);
    assert.equal(new Set(cases.map(({ complaint }) => complaint)).size, 1, motor);
    assert.equal(new Set(cases.map(({ correctDiagnosis }) => correctDiagnosis)).size, 4, motor);
    assert.equal(cases.length, 4, motor);
  }
});

test("cakram aus hanya ketahuan dengan mikrometer", () => {
  for (const { slug, measurements } of CASES.filter(({ correctDiagnosis }) => correctDiagnosis === "DISC_WORN")) {
    const disc = measurements.find(({ component }) => component === "DISC");
    assert.ok(disc, slug);
    assert.ok(readWithTool("VERNIER_CALIPER", disc.actualMm) >= disc.limitMm, slug);
    assert.ok(readWithTool("MICROMETER", disc.actualMm) < disc.limitMm, slug);
  }
});

test("part yang harus diganti selalu yang terbukti rusak", () => {
  for (const serviceCase of CASES) {
    const proof = findProof(serviceCase);
    assert.ok(serviceCase.partsToReplace.every((part) => proof.includes(part)), serviceCase.slug);
  }
});

test("setiap penyebab meninggalkan temuan yang berbeda", () => {
  for (const motor of Object.values(Motor)) {
    const proofs = CASES.filter((serviceCase) => serviceCase.motor === motor).map((item) => findProof(item).join());
    assert.equal(new Set(proofs).size, proofs.length, motor);
  }
});
