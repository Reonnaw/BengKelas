import type { Model } from "@/components/viewer/model";
import type { Component, Motor } from "@/generated/prisma/enums";
import { DISC_BRAKE } from "./model";
import { createCaliperBody, createDisc } from "./shapes";

type Shapes = Partial<Record<Component, Model["pieces"][number]["Shape"]>>;

function withShapes(shapes: Shapes): Model<Component> {
  return { ...DISC_BRAKE, pieces: DISC_BRAKE.pieces.map((piece) => ({ ...piece, Shape: shapes[piece.part] ?? piece.Shape })) };
}

// shortcut: gambar 2D-nya masih satu untuk ketiga motor, render tiap motor kalau bedanya perlu terlihat di sana.
/** Letak dan ukuran part-nya sama, supaya alat ukur dan urutan bongkarnya berlaku untuk semua motor. */
export const DISC_BRAKE_BY_MOTOR: Record<Motor, Model<Component>> = {
  MATIC: DISC_BRAKE,
  MANUAL: withShapes({
    DISC: createDisc({ holeRows: [1.16, 1.42], slant: 0.22, arms: 4 }),
    CALIPER_BODY: createCaliperBody("paint"),
  }),
  KOPLING: withShapes({
    DISC: createDisc({ holeRows: [1.1, 1.22, 1.34, 1.46], slant: -0.1, arms: 7, waves: 14 }),
    CALIPER_BODY: createCaliperBody("graphite"),
  }),
};
