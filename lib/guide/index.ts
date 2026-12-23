import { joinLabels } from "../labels.ts";
import { CVT_GUIDE } from "./cvt.ts";
import { DISC_BRAKE_GUIDE } from "./disc-brake.ts";
import { DRUM_BRAKE_GUIDE } from "./drum-brake.ts";
import { ENGINE_GUIDE } from "./engine.ts";
import type { SystemGuide } from "./types.ts";

export const SYSTEMS: readonly SystemGuide[] = [
  DISC_BRAKE_GUIDE,
  DRUM_BRAKE_GUIDE,
  CVT_GUIDE,
  ENGINE_GUIDE,
];

/** Alamat halaman dibuat dari namanya: "Kampas luar" menjadi "kampas-luar". */
function toSlug(label: string) {
  return label.toLowerCase().replaceAll(" ", "-");
}

export function systemPath(system: SystemGuide) {
  return `/belajar/${toSlug(system.label)}`;
}

export function partPath(system: SystemGuide, part: string) {
  return `${systemPath(system)}/${toSlug(system.parts[part].label)}`;
}

export function findSystem(slug: string) {
  return SYSTEMS.find(({ label }) => toSlug(label) === slug) ?? null;
}

export function findPart(system: SystemGuide, slug: string) {
  return Object.keys(system.parts).find((part) => toSlug(system.parts[part].label) === slug) ?? null;
}

export function describeRemoval(system: SystemGuide, part: string) {
  const blockers = system.removedAfter[part].map((blocker) => system.parts[blocker].label);
  return blockers.length === 0
    ? "Part ini bisa dilepas paling awal."
    : `Lepas ${joinLabels(blockers)} dulu, baru part ini bisa dilepas.`;
}
