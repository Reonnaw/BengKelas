import assert from "node:assert/strict";
import { test } from "node:test";
import { judgeStep, replaySteps, type StepInput, type StepRecord } from "./practice.ts";

const removeCaliper: StepInput[] = [
  { type: "REMOVE", component: "PAD_PIN" },
  { type: "REMOVE", component: "CALIPER_BOLTS" },
  { type: "REMOVE", component: "CALIPER_BODY" },
];

const measureDisc: StepInput = { type: "MEASURE", component: "DISC", tool: "MICROMETER" };

/** Menjalankan langkah berurutan seperti di server, lalu mengembalikan catatannya. */
function run(...inputs: StepInput[]) {
  const steps: StepRecord[] = [];
  for (const input of inputs) {
    const verdict = judgeStep(replaySteps(steps), input);
    if (verdict.status === "ignored") continue;
    steps.push({
      number: steps.length + 1,
      accepted: verdict.status === "accepted",
      component: null,
      tool: null,
      diagnosis: null,
      evidence: [],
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
  assert.equal(judgeStep(state, measureDisc).status, "accepted");
});

test("diagnosis sebelum mengukur ditolak", () => {
  const verdict = judgeStep(replaySteps([]), {
    type: "DIAGNOSE",
    diagnosis: "PADS_WORN",
    evidence: ["INNER_PAD"],
  });
  assert.equal(verdict.status, "rejected");
});

test("bukti harus berasal dari hasil ukur siswa", () => {
  const state = replaySteps(run(...removeCaliper, measureDisc));
  const diagnose = (evidence: StepRecord["evidence"]) =>
    judgeStep(state, { type: "DIAGNOSE", diagnosis: "DISC_WORN", evidence }).status;
  assert.equal(diagnose([]), "ignored");
  assert.equal(diagnose(["INNER_PAD"]), "ignored");
  assert.equal(diagnose(["DISC"]), "accepted");
});

test("setelah diagnosis, siswa tidak bisa mengukur atau mengubah diagnosis", () => {
  const diagnose: StepInput = { type: "DIAGNOSE", diagnosis: "DISC_WORN", evidence: ["DISC"] };
  const state = replaySteps(run(...removeCaliper, measureDisc, diagnose));
  assert.equal(state.diagnosis, "DISC_WORN");
  assert.equal(judgeStep(state, measureDisc).status, "ignored");
  assert.equal(judgeStep(state, { ...diagnose, diagnosis: "PADS_WORN" }).status, "ignored");
});

test("part hanya bisa diganti setelah diagnosis dan setelah dilepas", () => {
  const diagnose: StepInput = { type: "DIAGNOSE", diagnosis: "DISC_WORN", evidence: ["DISC"] };
  const removeDisc: StepInput = { type: "REMOVE", component: "DISC" };
  const replaceDisc: StepInput = { type: "REPLACE", component: "DISC" };
  const statusAfter = (...steps: StepInput[]) =>
    judgeStep(replaySteps(run(...removeCaliper, measureDisc, ...steps)), replaceDisc).status;

  assert.equal(statusAfter(removeDisc), "rejected");
  assert.equal(statusAfter(diagnose), "rejected");
  assert.equal(statusAfter(diagnose, removeDisc), "accepted");
  assert.equal(statusAfter(diagnose, removeDisc, replaceDisc), "ignored");
});

test("kasus baru bisa diselesaikan setelah diagnosis dan semua komponen terpasang", () => {
  const diagnose: StepInput = { type: "DIAGNOSE", diagnosis: "DISC_WORN", evidence: ["DISC"] };
  const installCaliper: StepInput[] = [
    { type: "INSTALL", component: "CALIPER_BODY" },
    { type: "INSTALL", component: "CALIPER_BOLTS" },
    { type: "INSTALL", component: "PAD_PIN" },
  ];
  const statusAfter = (...steps: StepInput[]) =>
    judgeStep(replaySteps(run(...steps)), { type: "FINISH" }).status;

  assert.equal(statusAfter(), "ignored");
  assert.equal(statusAfter(...removeCaliper, measureDisc, diagnose), "ignored");
  assert.equal(statusAfter(...removeCaliper, measureDisc, diagnose, ...installCaliper), "accepted");
});
