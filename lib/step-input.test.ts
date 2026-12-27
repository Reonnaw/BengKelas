import assert from "node:assert/strict";
import { test } from "node:test";
import { parseStepInput } from "./step-input.ts";

test("langkah yang benar diterima tanpa data tambahan dari browser", () => {
  assert.deepEqual(parseStepInput({ type: "REMOVE", component: "DISC", accepted: true }), {
    type: "REMOVE",
    component: "DISC",
  });
});

test("hasil periksa dari browser dibuang, karena yang menentukan server", () => {
  assert.deepEqual(parseStepInput({ type: "INSPECT", component: "PISTON", isFaulty: false }), {
    type: "INSPECT",
    component: "PISTON",
  });
});

test("data yang tidak dikenal ditolak", () => {
  const unknownValues = [
    null,
    "REMOVE",
    {},
    { type: "HACK" },
    { type: "REMOVE" },
    { type: "REMOVE", component: "toString" },
    { type: "MEASURE", component: "DISC" },
    { type: "MEASURE", component: "DISC", tool: "PENGGARIS", readMm: null },
    { type: "MEASURE", component: "DISC", tool: "MICROMETER" },
    { type: "MEASURE", component: "DISC", tool: "MICROMETER", readMm: "3,42" },
    { type: "MEASURE", component: "DISC", tool: "MICROMETER", readMm: -1 },
    { type: "MEASURE", component: "DISC", tool: "MICROMETER", readMm: NaN },
    { type: "DIAGNOSE", diagnosis: "PADS_WORN" },
    { type: "DIAGNOSE", diagnosis: "PADS_WORN", evidence: ["RODA"] },
  ];
  for (const value of unknownValues) {
    assert.equal(parseStepInput(value), null);
  }
});

test("bukti yang sama hanya dihitung sekali", () => {
  const input = { type: "DIAGNOSE", diagnosis: "PADS_WORN", evidence: ["DISC", "DISC"] };
  assert.deepEqual(parseStepInput(input), { ...input, evidence: ["DISC"] });
});
