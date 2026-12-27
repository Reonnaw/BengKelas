import type { Component, Diagnosis, StepType, Tool } from "../generated/prisma/enums.ts";
import {
  COMPONENT_LABELS,
  describeInspection,
  findCheckBlockers,
  findInstallBlockers,
  findRemoveBlockers,
  formatMm,
  INSPECTIONS,
  isReadCorrectly,
  TOOLS,
} from "./brake.ts";
import { joinLabels } from "./labels.ts";

export const DIAGNOSIS_LABELS: Record<Diagnosis, string> = {
  PADS_WORN: "Kampas habis",
  DISC_WORN: "Cakram aus",
  PISTON_STUCK: "Piston macet",
  PISTON_SEAL_LEAK: "Seal piston bocor",
};

export type StepInput =
  | { type: "REMOVE" | "INSTALL" | "REPLACE" | "INSPECT"; component: Component }
  /** `readMm` kosong berarti alatnya baru ditempelkan dan skalanya belum dibaca. */
  | { type: "MEASURE"; component: Component; tool: Tool; readMm: number | null }
  | { type: "DIAGNOSE"; diagnosis: Diagnosis; evidence: Component[] }
  | { type: "FINISH" };

export type StepRecord = {
  number: number;
  type: StepType;
  accepted: boolean;
  component: Component | null;
  tool: Tool | null;
  valueMm: number | null;
  readMm: number | null;
  isFaulty: boolean | null;
  diagnosis: Diagnosis | null;
  evidence: Component[];
};

/** `readMm` adalah angka yang dibaca siswa, `valueMm` angka yang ditunjukkan alatnya. */
export type Reading = { tool: Tool; readMm: number; valueMm: number };

export type PracticeState = {
  removed: ReadonlySet<Component>;
  /** Hasil ukur terakhir tiap komponen. */
  readings: ReadonlyMap<Component, Reading>;
  /** Hasil periksa dengan tangan. `true` berarti part itu rusak. */
  inspections: ReadonlyMap<Component, boolean>;
  diagnosis: Diagnosis | null;
  /** Komponen yang temuannya dipilih sebagai bukti diagnosis. */
  evidence: readonly Component[];
  /** Komponen yang sudah diganti dengan part baru. */
  replaced: ReadonlySet<Component>;
};

/** Menyusun keadaan rem dari catatan langkah. Langkah yang ditolak tidak mengubah rem. */
export function replaySteps(steps: readonly StepRecord[]): PracticeState {
  const removed = new Set<Component>();
  const readings = new Map<Component, Reading>();
  const inspections = new Map<Component, boolean>();
  const replaced = new Set<Component>();
  let diagnosis: Diagnosis | null = null;
  let evidence: readonly Component[] = [];

  for (const step of steps) {
    const { type, accepted, component, tool, valueMm, readMm, isFaulty } = step;
    if (!accepted) continue;
    if (type === "DIAGNOSE") ({ diagnosis, evidence } = step);
    if (type === "REMOVE" && component) removed.add(component);
    if (type === "INSTALL" && component) removed.delete(component);
    if (type === "REPLACE" && component) replaced.add(component);
    if (type === "MEASURE" && component && tool && valueMm !== null) {
      // Langkah lama tidak menyimpan bacaan siswa, karena dulu angkanya langsung ditampilkan.
      readings.set(component, { tool, valueMm, readMm: readMm ?? valueMm });
    }
    if (type === "INSPECT" && component && isFaulty !== null) inspections.set(component, isFaulty);
  }
  return { removed, readings, inspections, diagnosis, evidence, replaced };
}

/** Alat ukur hanya terlihat di model jika mengukur adalah langkah terakhir. */
export function findLatestMeasurement(steps: readonly StepRecord[]) {
  const last = steps.at(-1);
  if (last?.type !== "MEASURE" || !last.accepted || !last.component || !last.tool) return null;
  return { component: last.component, tool: last.tool, stepNumber: last.number };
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
    case "REPLACE":
      return judgeReplace(state, step.component);
    case "MEASURE":
      return judgeCheck(state, step.component);
    case "INSPECT":
      return INSPECTIONS[step.component]
        ? judgeCheck(state, step.component)
        : ignored(`${COMPONENT_LABELS[step.component]} tidak diperiksa dengan tangan.`);
    case "DIAGNOSE":
      return judgeDiagnose(state, step.evidence);
    case "FINISH":
      return canFinish(state)
        ? ACCEPTED
        : ignored("Kirim diagnosis dan pasang semua komponen sebelum menyelesaikan kasus.");
  }
}

export function canFinish({ removed, diagnosis }: PracticeState) {
  return diagnosis !== null && removed.size === 0;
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

function judgeReplace(
  { removed, diagnosis, replaced }: PracticeState,
  component: Component,
): Verdict {
  if (replaced.has(component)) return ignored(`${COMPONENT_LABELS[component]} sudah diganti.`);
  if (!diagnosis) return rejected("Kirim diagnosis dulu sebelum mengganti part.");

  return removed.has(component)
    ? ACCEPTED
    : rejected(`Lepas ${listLabels([component])} dulu sebelum menggantinya.`);
}

function judgeCheck({ removed, diagnosis }: PracticeState, component: Component): Verdict {
  if (diagnosis) return ignored("Pemeriksaan ditutup setelah diagnosis dikirim.");

  const blockers = findCheckBlockers(component, removed);
  return blockers.length === 0 ? ACCEPTED : rejected(`Lepas ${listLabels(blockers)} dulu.`);
}

function judgeDiagnose(
  { readings, inspections, diagnosis }: PracticeState,
  evidence: Component[],
): Verdict {
  if (diagnosis) return ignored("Diagnosis sudah dikirim dan tidak bisa diubah.");
  if (readings.size + inspections.size === 0) {
    return rejected("Ukur atau periksa komponen dulu sebelum memilih kerusakan.");
  }

  const hasValidEvidence =
    evidence.length > 0 && evidence.every((item) => readings.has(item) || inspections.has(item));
  return hasValidEvidence ? ACCEPTED : ignored("Pilih minimal satu temuan sebagai bukti.");
}

function rejected(reason: string): Verdict {
  return { status: "rejected", reason };
}

function ignored(reason: string): Verdict {
  return { status: "ignored", reason };
}

export function listLabels(components: readonly Component[]) {
  return joinLabels(components.map((component) => COMPONENT_LABELS[component]));
}

export function describeStep(step: StepRecord): string {
  const { type, component, tool, valueMm, readMm, isFaulty, diagnosis, evidence } = step;
  const label = component ? COMPONENT_LABELS[component] : "";
  switch (type) {
    case "REMOVE":
      return `${label} dilepas.`;
    case "INSTALL":
      return `${label} dipasang.`;
    case "REPLACE":
      return `${label} diganti baru.`;
    case "MEASURE":
      return tool && valueMm !== null
        ? `${label} diukur dengan ${TOOLS[tool].label.toLowerCase()}: ${formatMm(readMm ?? valueMm, tool)}.`
        : `${label} diukur.`;
    case "INSPECT":
      return component && isFaulty !== null
        ? `${label} diperiksa: ${describeInspection(component, isFaulty)}.`
        : `${label} diperiksa.`;
    case "DIAGNOSE":
      return diagnosis
        ? `Diagnosis dikirim: ${DIAGNOSIS_LABELS[diagnosis].toLowerCase()}, dengan bukti ${listLabels(evidence)}.`
        : "Diagnosis dikirim.";
    case "FINISH":
      return "Kasus selesai.";
  }
}

const STEP_VERBS: Record<StepType, string> = {
  REMOVE: "Lepas",
  INSTALL: "Pasang",
  MEASURE: "Ukur",
  INSPECT: "Periksa",
  DIAGNOSE: "Kirim diagnosis",
  REPLACE: "Ganti",
  FINISH: "Selesai",
};

/** Untuk langkah yang ditolak: apa yang dicoba siswa, bukan apa yang terjadi. */
export function describeTriedStep({ type, component }: StepRecord): string {
  return component ? `${STEP_VERBS[type]} ${listLabels([component])}` : STEP_VERBS[type];
}

/** Kosong kalau bacaannya benar. */
export function describeMisreading(reading: Reading) {
  return isReadCorrectly(reading) ? "" : `Skalanya menunjukkan ${formatMm(reading.valueMm, reading.tool)}.`;
}

/** Satu kalimat untuk satu langkah. Alasan penolakan tidak disimpan, jadi dihitung ulang dari langkah sebelumnya. */
export function describeRecordedStep(steps: readonly StepRecord[], index: number): string {
  const step = steps[index];
  if (step.accepted) {
    const { component, tool, valueMm, readMm } = step;
    const isRead = component && tool && valueMm !== null && readMm !== null;
    return `${describeStep(step)} ${isRead ? describeMisreading({ tool, valueMm, readMm }) : ""}`.trim();
  }

  const verdict = judgeStep(replaySteps(steps.slice(0, index)), step as StepInput);
  return `${describeTriedStep(step)} ditolak. ${verdict.status === "rejected" ? verdict.reason : ""}`.trim();
}
