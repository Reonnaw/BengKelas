import type { Component, Tool } from "../generated/prisma/enums.ts";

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

/** `decimals` adalah ketelitian hasil baca tiap alat. */
export const TOOLS: Record<Tool, { label: string; decimals: number }> = {
  VERNIER_CALIPER: { label: "Jangka sorong", decimals: 1 },
  MICROMETER: { label: "Mikrometer", decimals: 2 },
};

export function readWithTool(tool: Tool, actualMm: number) {
  return Number(actualMm.toFixed(TOOLS[tool].decimals));
}

/** Meleset satu garis masih dianggap benar, karena garis di sebelahnya memang hampir lurus. */
export function isReadCorrectly({ tool, readMm, valueMm }: { tool: Tool; readMm: number; valueMm: number }) {
  return Math.abs(readMm - valueMm) < 1.5 * 10 ** -TOOLS[tool].decimals;
}

export function formatMm(valueMm: number, tool: Tool) {
  const text = valueMm.toLocaleString("id-ID", { minimumFractionDigits: TOOLS[tool].decimals });
  return `${text} mm`;
}

/** Tebal kampas yang digambar di model 3D. Komponen lain digambar sama di semua kasus. */
export type VisiblePads = { INNER_PAD?: number; OUTER_PAD?: number };

/**
 * Dibulatkan ke atas per 0,5 mm. Kampas yang aus jadi terlihat aus, tetapi angka persisnya
 * tidak ikut terkirim ke browser dan tetap harus diukur.
 */
export function findVisiblePads(measurements: readonly { component: Component; actualMm: number }[]): VisiblePads {
  const thicknessOf = (pad: Component) => {
    const actualMm = measurements.find(({ component }) => component === pad)?.actualMm;
    return actualMm && Math.ceil(actualMm * 2) / 2;
  };
  return { INNER_PAD: thicknessOf("INNER_PAD"), OUTER_PAD: thicknessOf("OUTER_PAD") };
}

// BELUM DIVERIFIKASI: tanda rusaknya belum dicek ke buku servis.
/**
 * Part yang diperiksa dengan tangan, karena rusaknya tidak terlihat dari ukurannya.
 * Kalimatnya harus benar juga untuk part yang sudah dilepas.
 * Seal mengeras saat piston macet maupun saat bocor, jadi penyebabnya baru jelas dari temuan lainnya.
 */
export const INSPECTIONS: Partial<Record<Component, { good: string; faulty: string }>> = {
  CALIPER_BODY: {
    good: "kering, tidak ada minyak rem di sekitar piston",
    faulty: "basah oleh minyak rem di sekitar piston",
  },
  PISTON: {
    good: "tidak seret di lubangnya",
    faulty: "seret di lubangnya",
  },
  PISTON_SEAL: {
    good: "masih lentur",
    faulty: "mengeras, tidak lentur lagi",
  },
};

export function describeInspection(component: Component, isFaulty: boolean) {
  const inspection = INSPECTIONS[component];
  return inspection ? inspection[isFaulty ? "faulty" : "good"] : "";
}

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

/** Kampas harus dilepas untuk diukur. Part lain bisa diperiksa di tempat begitu tidak terhalang. */
export function findCheckBlockers(component: Component, removed: ReadonlySet<Component>) {
  if (removed.has(component)) return [];
  const isPad = component === "INNER_PAD" || component === "OUTER_PAD";
  return isPad ? [component] : findRemoveBlockers(component, removed);
}
