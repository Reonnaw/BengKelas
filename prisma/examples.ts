import type { Component, Diagnosis } from "../generated/prisma/enums.ts";
import { COMPONENTS, readWithTool } from "../lib/brake.ts";
import { judgeStep, replaySteps, type StepInput, type StepRecord } from "../lib/practice.ts";
import { type AnswerKey, findProof } from "../lib/scoring.ts";

/** Yang tidak disebut berarti dikerjakan dengan benar. */
type Slips = {
  /** Dicoba dilepas di awal, padahal belum waktunya. */
  tooEarly?: Component[];
  unmeasured?: Component[];
  wrongTool?: Component[];
  diagnosis?: Diagnosis;
  evidence?: Component[];
  replaces?: Component[];
  stopsBeforeDiagnosis?: boolean;
};

/** Pekerjaan contoh tiap akun, per kasus. Akun yang tidak ada di sini mulai dari kosong. */
export const EXAMPLES: Record<string, Record<string, Slips>> = {
  siswa3: {
    "kampas-habis": {},
    "piston-macet": { wrongTool: ["DISC"] },
    "cakram-aus": {},
  },
  siswa4: {
    "kampas-habis": { tooEarly: ["CALIPER_BODY"], wrongTool: ["DISC"] },
    "piston-macet": { diagnosis: "PADS_WORN", evidence: ["OUTER_PAD"], replaces: ["INNER_PAD", "OUTER_PAD"] },
  },
  siswa5: {
    "kampas-habis": { unmeasured: ["OUTER_PAD"], evidence: ["INNER_PAD"] },
    "cakram-aus": { wrongTool: ["DISC"] },
  },
  siswa6: {
    "kampas-habis": { tooEarly: ["PISTON"], wrongTool: ["DISC"], evidence: ["INNER_PAD", "OUTER_PAD", "DISC"] },
    "piston-macet": { stopsBeforeDiagnosis: true },
  },
  siswa7: {
    "kampas-habis": { tooEarly: ["CALIPER_BODY", "OUTER_PAD"], unmeasured: ["DISC"] },
    "piston-macet": { diagnosis: "PISTON_SEAL_LEAK", evidence: ["PISTON_SEAL"], replaces: ["PISTON_SEAL"] },
    "cakram-aus": { replaces: ["DISC", "INNER_PAD", "OUTER_PAD"] },
  },
  siswa8: { "kampas-habis": { stopsBeforeDiagnosis: true } },
  ...Object.fromEntries(
    ["juri1", "juri2", "juri3"].map((judge) => [
      judge,
      {
        "kampas-habis": { tooEarly: ["PISTON"], wrongTool: ["DISC"] },
        "piston-macet": { stopsBeforeDiagnosis: true },
      },
    ]),
  ),
};

/** Mengerjakan satu kasus dengan aturan yang sama seperti di ruang praktik. */
export function workOn(key: AnswerKey, slips: Slips): StepRecord[] {
  const { tooEarly = [], unmeasured = [], wrongTool = [], stopsBeforeDiagnosis = false } = slips;
  const { diagnosis = key.correctDiagnosis, evidence = findProof(key), replaces = key.partsToReplace } = slips;
  const steps: StepRecord[] = [];

  function take(input: StepInput) {
    const { status } = judgeStep(replaySteps(steps), input);
    if (status === "ignored") return;

    const step: StepRecord = {
      number: steps.length + 1,
      accepted: status === "accepted",
      component: null,
      tool: null,
      valueMm: null,
      isFaulty: null,
      diagnosis: null,
      evidence: [],
      ...input,
    };
    if (step.accepted && input.type === "MEASURE") {
      const actual = key.measurements.find(({ component }) => component === input.component);
      if (actual) step.valueMm = readWithTool(input.tool, actual.actualMm);
    }
    if (step.accepted && input.type === "INSPECT") {
      step.isFaulty = key.failedInspections.includes(input.component);
    }
    steps.push(step);
  }
  const remove = (component: Component) => take({ type: "REMOVE", component });

  tooEarly.forEach(remove);
  (["PAD_PIN", "CALIPER_BOLTS", "CALIPER_BODY", "OUTER_PAD", "INNER_PAD"] as const).forEach(remove);
  for (const { component, correctTool } of key.measurements) {
    if (unmeasured.includes(component)) continue;
    const otherTool = correctTool === "MICROMETER" ? "VERNIER_CALIPER" : "MICROMETER";
    take({ type: "MEASURE", component, tool: wrongTool.includes(component) ? otherTool : correctTool });
  }
  take({ type: "INSPECT", component: "PISTON" });
  if (stopsBeforeDiagnosis) return steps;

  if (evidence.includes("PISTON_SEAL")) {
    remove("PISTON");
    take({ type: "INSPECT", component: "PISTON_SEAL" });
  }
  take({ type: "DIAGNOSE", diagnosis, evidence });
  for (const component of replaces) {
    remove(component);
    take({ type: "REPLACE", component });
  }
  // Pasang adalah kebalikan bongkar. Part yang tidak pernah dilepas diabaikan.
  for (const component of COMPONENTS.toReversed()) take({ type: "INSTALL", component });
  take({ type: "FINISH" });
  return steps;
}
