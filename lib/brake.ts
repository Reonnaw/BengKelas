import type { Component } from "../generated/prisma/enums.ts";

export const COMPONENT_LABELS: Record<Component, string> = {
  PAD_PIN: "Pin kampas",
  CALIPER_BOLTS: "Baut kaliper",
  CALIPER_BODY: "Bodi kaliper",
  OUTER_PAD: "Kampas luar",
  INNER_PAD: "Kampas dalam",
  PISTON: "Piston",
  PISTON_SEAL: "Seal piston",
  DISC: "Cakram",
};

export const COMPONENTS = Object.keys(COMPONENT_LABELS) as Component[];

// BELUM DIVERIFIKASI: urutan ini belum dicek ke buku servis.
/** Komponen yang harus sudah dilepas sebelum komponen ini bisa dilepas. */
const REMOVED_BEFORE: Record<Component, readonly Component[]> = {
  PAD_PIN: [],
  CALIPER_BOLTS: ["PAD_PIN"],
  CALIPER_BODY: ["CALIPER_BOLTS"],
  OUTER_PAD: ["CALIPER_BODY"],
  INNER_PAD: ["CALIPER_BODY"],
  PISTON: ["OUTER_PAD", "INNER_PAD"],
  PISTON_SEAL: ["PISTON"],
  DISC: ["CALIPER_BODY"],
};

export function findRemoveBlockers(component: Component, removed: ReadonlySet<Component>) {
  return REMOVED_BEFORE[component].filter((other) => !removed.has(other));
}

/** Urutan pasang adalah kebalikan urutan bongkar. */
export function findInstallBlockers(component: Component, removed: ReadonlySet<Component>) {
  return COMPONENTS.filter(
    (other) => removed.has(other) && REMOVED_BEFORE[other].includes(component),
  );
}
