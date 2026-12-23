import { type Model, placement, pose } from "@/components/viewer/model";
import type { Component } from "@/generated/prisma/enums";
import {
  BOLT_POSITION,
  CaliperBody,
  CaliperBolt,
  Disc,
  InnerPad,
  OuterPad,
  PadPin,
  PIN_X,
  Piston,
  PistonSeal,
} from "./shapes";

const QUARTER_TURN = Math.PI / 2;

/** Jarak titik tengah kampas dari poros cakram. */
const PAD_X = 1.28;
const BOLT_X = PAD_X + BOLT_POSITION.x;

/**
 * Part yang dilepas ditata berjajar di sekitar cakram, seperti di atas meja kerja.
 * Pojok kanan atas dikosongkan karena di sana ada tombol.
 */
const PIECES: Model<Component>["pieces"] = [
  {
    id: "disc",
    part: "DISC",
    Shape: Disc,
    installed: pose([0, 0, 0]),
    removed: pose([-1.1, 0, -0.4]),
  },
  {
    id: "body",
    part: "CALIPER_BODY",
    Shape: CaliperBody,
    installed: pose([PAD_X, 0, 0]),
    removed: pose([2.55, 0.25, 0], [0.1, 2.55, 0]),
  },
  {
    id: "inner-pad",
    part: "INNER_PAD",
    Shape: InnerPad,
    installed: pose([PAD_X, 0, 0]),
    removed: pose([2.55, -1.95, 0.3], [-0.2, -0.5, QUARTER_TURN]),
  },
  {
    id: "outer-pad",
    part: "OUTER_PAD",
    Shape: OuterPad,
    installed: pose([PAD_X, 0, 0]),
    removed: pose([0.95, -1.95, 0.3], [0.2, Math.PI - 0.5, QUARTER_TURN]),
  },
  {
    id: "piston",
    part: "PISTON",
    inside: "CALIPER_BODY",
    Shape: Piston,
    installed: pose([PAD_X, 0, 0.39]),
    removed: pose([-1.95, -2, 0.3], [0.35, 2.6, 0]),
  },
  {
    id: "piston-seal",
    part: "PISTON_SEAL",
    inside: "CALIPER_BODY",
    Shape: PistonSeal,
    installed: pose([PAD_X, 0, 0.39]),
    removed: pose([-1.05, -2, 0.3], [0.35, 0.7, 0]),
  },
  {
    id: "pin",
    part: "PAD_PIN",
    Shape: PadPin,
    installed: pose([PAD_X + PIN_X, 0, 0]),
    removed: pose([-1.5, 1.95, 0.2], [0, QUARTER_TURN, 0]),
  },
  {
    id: "bolt-top",
    part: "CALIPER_BOLTS",
    Shape: CaliperBolt,
    installed: pose([BOLT_X, BOLT_POSITION.y, 0]),
    removed: pose([0.15, 2.16, 0.2], [0, QUARTER_TURN, 0]),
  },
  {
    id: "bolt-bottom",
    part: "CALIPER_BOLTS",
    Shape: CaliperBolt,
    installed: pose([BOLT_X, -BOLT_POSITION.y, 0]),
    removed: pose([0.15, 1.74, 0.2], [0, QUARTER_TURN, 0]),
  },
];

export const DISC_BRAKE: Model<Component> = {
  pieces: PIECES,
  whole: placement(1.35, [-0.35, 0.1, 0]),
  apart: placement(1, [-0.3, 0.12, 0]),
};
