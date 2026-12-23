import assert from "node:assert/strict";
import { test } from "node:test";
import { judgeStep, replaySteps, type StepInput, type StepRecord } from "./practice.ts";

/** Menjalankan langkah berurutan seperti di server, lalu mengembalikan catatannya. */
function run(...inputs: StepInput[]) {
  const steps: StepRecord[] = [];
  for (const input of inputs) {
    const verdict = judgeStep(replaySteps(steps), input);
    if (verdict.status === "ignored") continue;
    steps.push({ number: steps.length + 1, accepted: verdict.status === "accepted", ...input });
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
