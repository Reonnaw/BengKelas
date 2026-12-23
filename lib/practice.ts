import type { Component, StepType, Tool } from "../generated/prisma/enums.ts";
import {
  COMPONENT_LABELS,
  findInstallBlockers,
  findMeasureBlockers,
  findRemoveBlockers,
  formatMm,
} from "./brake.ts";

export type StepInput =
  | { type: "REMOVE" | "INSTALL"; component: Component }
  | { type: "MEASURE"; component: Component; tool: Tool };

export type StepRecord = {
  number: number;
  type: StepType;
  accepted: boolean;
  component: Component | null;
  tool: Tool | null;
  valueMm: number | null;
};

export type Reading = { tool: Tool; valueMm: number };

export type PracticeState = {
  removed: ReadonlySet<Component>;
  /** Hasil ukur terakhir tiap komponen. */
  readings: ReadonlyMap<Component, Reading>;
};

/** Menyusun keadaan rem dari catatan langkah. Langkah yang ditolak tidak mengubah rem. */
export function replaySteps(steps: readonly StepRecord[]): PracticeState {
  const removed = new Set<Component>();
  const readings = new Map<Component, Reading>();

  for (const { type, accepted, component, tool, valueMm } of steps) {
    if (!accepted) continue;
    if (type === "REMOVE" && component) removed.add(component);
    if (type === "INSTALL" && component) removed.delete(component);
    if (type === "MEASURE" && component && tool && valueMm !== null) {
      readings.set(component, { tool, valueMm });
    }
  }
  return { removed, readings };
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
    case "MEASURE":
      return judgeMeasure(state, step.component);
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

function judgeMeasure({ removed }: PracticeState, component: Component): Verdict {
  const blockers = findMeasureBlockers(component, removed);
  return blockers.length === 0
    ? ACCEPTED
    : rejected(`Lepas ${listLabels(blockers)} dulu sebelum mengukur.`);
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

export function describeStep({ type, component, tool, valueMm }: StepRecord): string {
  const label = component ? COMPONENT_LABELS[component] : "";
  switch (type) {
    case "REMOVE":
      return `${label} dilepas.`;
    case "INSTALL":
      return `${label} dipasang.`;
    case "MEASURE":
      return tool && valueMm !== null
        ? `${label} diukur: ${formatMm(valueMm, tool)}.`
        : `${label} diukur.`;
    default:
      return "Langkah dicatat.";
  }
}
