import assert from "node:assert/strict";
import { test } from "node:test";
import { parseStepInput } from "./step-input.ts";

test("langkah yang benar diterima tanpa data tambahan dari browser", () => {
  assert.deepEqual(parseStepInput({ type: "REMOVE", component: "DISC", accepted: true }), {
    type: "REMOVE",
    component: "DISC",
  });
});

test("data yang tidak dikenal ditolak", () => {
  for (const value of [null, "REMOVE", {}, { type: "HACK" }, { type: "REMOVE" }, { type: "REMOVE", component: "toString" }]) {
    assert.equal(parseStepInput(value), null);
  }
});
