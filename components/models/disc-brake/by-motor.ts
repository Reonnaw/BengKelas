import type { Model } from "@/components/viewer/model";
import type { Component, Motor } from "@/generated/prisma/enums";
import type { VisiblePads } from "@/lib/brake";
import { DISC_BRAKE } from "./model";
import { createCaliperBody, createDisc, createPad } from "./shapes";

type Shapes = Partial<Record<Component, Model["pieces"][number]["Shape"]>>;

function withShapes(model: Model<Component>, shapes: Shapes): Model<Component> {
  return { ...model, pieces: model.pieces.map((piece) => ({ ...piece, Shape: shapes[piece.part] ?? piece.Shape })) };
}

export function withPads(model: Model<Component>, pads: VisiblePads) {
  return withShapes(model, { INNER_PAD: createPad(-1, pads.INNER_PAD), OUTER_PAD: createPad(1, pads.OUTER_PAD) });
}

/** Letak dan ukuran part-nya sama, supaya alat ukur dan urutan bongkarnya berlaku untuk semua motor. */
export const DISC_BRAKE_BY_MOTOR: Record<Motor, Model<Component>> = {
  MATIC: DISC_BRAKE,
  MANUAL: withShapes(DISC_BRAKE, {
    DISC: createDisc({ holeRows: [1.16, 1.42], slant: 0.22, arms: 4 }),
    CALIPER_BODY: createCaliperBody("paint"),
  }),
  KOPLING: withShapes(DISC_BRAKE, {
    DISC: createDisc({ holeRows: [1.1, 1.22, 1.34, 1.46], slant: -0.1, arms: 7, waves: 14 }),
    CALIPER_BODY: createCaliperBody("graphite"),
  }),
};
