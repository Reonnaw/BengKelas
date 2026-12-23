import type { Component, StepType } from "../generated/prisma/enums.ts";
import { COMPONENT_LABELS, findInstallBlockers, findRemoveBlockers } from "./brake.ts";

export type StepInput = { type: "REMOVE" | "INSTALL"; component: Component };

export type StepRecord = {
  number: number;
  type: StepType;
  accepted: boolean;
  component: Component | null;
};

export type PracticeState = {
  removed: ReadonlySet<Component>;
};

/** Menyusun keadaan rem dari catatan langkah. Langkah yang ditolak tidak mengubah rem. */
export function replaySteps(steps: readonly StepRecord[]): PracticeState {
  const removed = new Set<Component>();

  for (const { type, accepted, component } of steps) {
    if (!accepted) continue;
    if (type === "REMOVE" && component) removed.add(component);
    if (type === "INSTALL" && component) removed.delete(component);
  }
  return { removed };
}

/**
 * `rejected`: siswa salah urutan. Dicatat dan mengurangi skor.
 * `ignored`: langkah tidak mengubah apa pun, misalnya ketukan ganda. Tidak dicatat.
 */
export type Verdict =
  | { status: "accepted" }
  | { status: "rejected"; reason: string }
  | { status: "ignored"; reason: string };

const ACCEPTED: Verdict = { status: "accepted" };

export function judgeStep(state: PracticeState, step: StepInput): Verdict {
  switch (step.type) {
    case "REMOVE":
      return judgeRemove(state, step.component);
    case "INSTALL":
      return judgeInstall(state, step.component);
  }
}

function judgeRemove({ removed }: PracticeState, component: Component): Verdict {
  if (removed.has(component)) return ignored(`${COMPONENT_LABELS[component]} sudah dilepas.`);

  const blockers = findRemoveBlockers(component, removed);
  return blockers.length === 0 ? ACCEPTED : rejected(`Lepas ${listLabels(blockers)} dulu.`);
}

function judgeInstall({ removed }: PracticeState, component: Component): Verdict {
  if (!removed.has(component)) return ignored(`${COMPONENT_LABELS[component]} sudah terpasang.`);

  const blockers = findInstallBlockers(component, removed);
  return blockers.length === 0 ? ACCEPTED : rejected(`Pasang ${listLabels(blockers)} dulu.`);
}

function rejected(reason: string): Verdict {
  return { status: "rejected", reason };
}

function ignored(reason: string): Verdict {
  return { status: "ignored", reason };
}

const listFormat = new Intl.ListFormat("id");

function listLabels(components: readonly Component[]) {
  return listFormat.format(components.map((component) => COMPONENT_LABELS[component].toLowerCase()));
}

export function describeStep({ type, component }: StepRecord): string {
  const label = component ? COMPONENT_LABELS[component] : "";
  switch (type) {
    case "REMOVE":
      return `${label} dilepas.`;
    case "INSTALL":
      return `${label} dipasang.`;
    default:
      return "Langkah dicatat.";
  }
}
