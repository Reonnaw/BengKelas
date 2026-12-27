import { joinLabels } from "../labels.ts";
import { CHAIN_DRIVE_GUIDE } from "./chain-drive.ts";
import { CLUTCH_GUIDE } from "./clutch.ts";
import { CVT_GUIDE } from "./cvt.ts";
import { DISC_BRAKE_GUIDE } from "./disc-brake.ts";
import { DOUBLE_CLUTCH_GUIDE } from "./double-clutch.ts";
import { DRUM_BRAKE_GUIDE } from "./drum-brake.ts";
import { ENGINE_GUIDE } from "./engine.ts";
import { GEARBOX_GUIDE } from "./gearbox.ts";
import type { MotorGuide, MotorId, SystemGuide } from "./types.ts";

/** Rem dan mesinnya sama. Yang berbeda cara tenaga mesin sampai ke roda belakang. */
export const MOTORS: Record<MotorId, MotorGuide> = {
  MATIC: {
    id: "MATIC",
    label: "Motor matic",
    summary: "Tinggal buka gas. Kopling dan rasionya diatur CVT.",
    gearShift: "Tidak perlu",
    clutch: "Otomatis",
    finalDrive: "V-belt",
    systems: [DISC_BRAKE_GUIDE, DRUM_BRAKE_GUIDE, CVT_GUIDE, ENGINE_GUIDE],
  },
  MANUAL: {
    id: "MANUAL",
    label: "Motor manual",
    summary: "Gigi dipindah dengan kaki. Koplingnya membuka sendiri saat pedal gigi diinjak.",
    gearShift: "Pedal kaki kiri",
    clutch: "Otomatis",
    finalDrive: "Rantai",
    systems: [DISC_BRAKE_GUIDE, DRUM_BRAKE_GUIDE, ENGINE_GUIDE, DOUBLE_CLUTCH_GUIDE, GEARBOX_GUIDE, CHAIN_DRIVE_GUIDE],
  },
  KOPLING: {
    id: "KOPLING",
    label: "Motor kopling",
    summary: "Gigi dipindah dengan kaki, sambil menarik tuas kopling dengan tangan kiri.",
    gearShift: "Pedal kaki kiri",
    clutch: "Tuas tangan kiri",
    finalDrive: "Rantai",
    systems: [DISC_BRAKE_GUIDE, DRUM_BRAKE_GUIDE, ENGINE_GUIDE, CLUTCH_GUIDE, GEARBOX_GUIDE, CHAIN_DRIVE_GUIDE],
  },
};

/** Alamat halaman dibuat dari namanya: "Kampas luar" menjadi "kampas-luar". */
export function toSlug(label: string) {
  return label.toLowerCase().replaceAll(" ", "-");
}

export function motorPath(motor: MotorGuide) {
  return `/belajar/${toSlug(motor.label)}`;
}

export function systemPath(motor: MotorGuide, system: SystemGuide) {
  return `${motorPath(motor)}/${toSlug(system.label)}`;
}

export function partPath(motor: MotorGuide, system: SystemGuide, part: string) {
  return `${systemPath(motor, system)}/${toSlug(system.parts[part].label)}`;
}

export function findMotor(slug: string) {
  return Object.values(MOTORS).find(({ label }) => toSlug(label) === slug) ?? null;
}

export function findSystem(motor: MotorGuide, slug: string) {
  return motor.systems.find(({ label }) => toSlug(label) === slug) ?? null;
}

/** Motor dan sistem dari alamat halamannya. */
export function findMotorSystem(slugs: { motor: string; system: string }) {
  const motor = findMotor(slugs.motor);
  const system = motor && findSystem(motor, slugs.system);
  return system ? { motor, system } : null;
}

export function findPart(system: SystemGuide, slug: string) {
  return Object.keys(system.parts).find((part) => toSlug(system.parts[part].label) === slug) ?? null;
}

/** Part yang masih menghalangi. Kosong berarti part ini bisa dilepas sekarang. */
export function findBlockingParts(system: SystemGuide, part: string, removed: ReadonlySet<string>) {
  return system.removedAfter[part].filter((other) => !removed.has(other));
}

export function describeRemoval(system: SystemGuide, part: string) {
  const blockers = system.removedAfter[part].map((blocker) => system.parts[blocker].label);
  return blockers.length === 0
    ? "Part ini bisa dilepas paling awal."
    : `Lepas ${joinLabels(blockers)} dulu, baru part ini bisa dilepas.`;
}
