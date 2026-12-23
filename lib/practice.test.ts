import assert from "node:assert/strict";
import { test } from "node:test";
import { judgeStep, replaySteps, type StepInput, type StepRecord } from "./practice.ts";

const removeCaliper: StepInput[] = [
  { type: "REMOVE", component: "PAD_PIN" },
  { type: "REMOVE", component: "CALIPER_BOLTS" },
  { type: "REMOVE", component: "CALIPER_BODY" },
];

/** Menjalankan langkah berurutan seperti di server, lalu mengembalikan catatannya. */
function run(...inputs: StepInput[]) {
  const steps: StepRecord[] = [];
  for (const input of inputs) {
    const verdict = judgeStep(replaySteps(steps), input);
    if (verdict.status === "ignored") continue;
    steps.push({
      number: steps.length + 1,
      accepted: verdict.status === "accepted",
      tool: null,
      valueMm: input.type === "MEASURE" ? 0.7 : null,
      ...input,
    });
  }
  return steps;
}

test("langkah yang salah urutan ditolak dan tidak mengubah rem", () => {
  const steps = run({ type: "REMOVE", component: "CALIPER_BODY" });
  assert.equal(steps[0].accepted, false);
  assert.equal(replaySteps(steps).removed.size, 0);
});

test("alasan penolakan menyebut komponen yang menahan", () => {
  const verdict = judgeStep(replaySteps([]), { type: "REMOVE", component: "PISTON" });
  assert.deepEqual(verdict, { status: "rejected", reason: "Lepas kampas luar dan kampas dalam dulu." });
});

test("ketukan ganda tidak dicatat", () => {
  const removePin: StepInput = { type: "REMOVE", component: "PAD_PIN" };
  assert.equal(run(removePin, removePin).length, 1);
});

test("komponen yang dipasang lagi tidak dihitung lepas", () => {
  const steps = run(
    { type: "REMOVE", component: "PAD_PIN" },
    { type: "INSTALL", component: "PAD_PIN" },
  );
  assert.equal(replaySteps(steps).removed.has("PAD_PIN"), false);
});

test("kampas yang belum dilepas tidak bisa diukur", () => {
  const measurePad: StepInput = { type: "MEASURE", component: "INNER_PAD", tool: "VERNIER_CALIPER" };
  const beforeRemoval = replaySteps(run(...removeCaliper, measurePad));
  assert.equal(beforeRemoval.readings.size, 0);

  const removePad: StepInput = { type: "REMOVE", component: "INNER_PAD" };
  const afterRemoval = replaySteps(run(...removeCaliper, removePad, measurePad));
  assert.deepEqual(afterRemoval.readings.get("INNER_PAD"), { tool: "VERNIER_CALIPER", valueMm: 0.7 });
});

test("cakram bisa diukur di tempat setelah kaliper lepas", () => {
  const state = replaySteps(run(...removeCaliper));
  const measureDisc: StepInput = { type: "MEASURE", component: "DISC", tool: "MICROMETER" };
  assert.equal(judgeStep(state, measureDisc).status, "accepted");
});
