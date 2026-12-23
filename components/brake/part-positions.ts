import type { Component } from "@/generated/prisma/enums";

type Position = [x: number, y: number, z: number];

const INSTALLED: Position = [0, 0, 0];

/** Pergeseran dari posisi terpasang. Komponen yang dilepas tetap terlihat supaya bisa diukur. */
const REMOVED_POSITIONS: Record<Component, Position> = {
  PAD_PIN: [0.1, 1.5, 0.3],
  CALIPER_BOLTS: [-3.7, 0, 0.6],
  CALIPER_BODY: [1.3, 0, 0],
  OUTER_PAD: [0.2, -1.5, 0.6],
  INNER_PAD: [1.2, -1.5, 0.2],
  PISTON: [1, 1.3, 0.3],
  PISTON_SEAL: [1.7, 1.3, 0.3],
  DISC: [-0.2, 0, -1],
};

/** Piston dan seal ada di dalam bodi kaliper, jadi ikut bergeser bersamanya. */
const INSIDE_CALIPER_BODY: readonly Component[] = ["PISTON", "PISTON_SEAL"];

export function positionOf(component: Component, removed: ReadonlySet<Component>): Position {
  if (removed.has(component)) return REMOVED_POSITIONS[component];
  if (INSIDE_CALIPER_BODY.includes(component) && removed.has("CALIPER_BODY")) {
    return REMOVED_POSITIONS.CALIPER_BODY;
  }
  return INSTALLED;
}
