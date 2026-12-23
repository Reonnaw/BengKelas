import type { ComponentType } from "react";
import { Euler, Quaternion, Vector3 } from "three";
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
} from "./part-shapes";

type Triple = [x: number, y: number, z: number];

export type Pose = { position: Vector3; rotation: Quaternion };

/** Satu benda di layar. Komponen baut kaliper terdiri dari dua benda. */
export type Piece = {
  id: string;
  component: Component;
  Shape: ComponentType<{ isNew: boolean }>;
  installed: Pose;
  removed: Pose;
};

const QUARTER_TURN = Math.PI / 2;

function pose(position: Triple, rotation: Triple = [0, 0, 0]): Pose {
  return {
    position: new Vector3(...position),
    rotation: new Quaternion().setFromEuler(new Euler(...rotation)),
  };
}

/** Jarak titik tengah kampas dari poros cakram. */
const PAD_X = 1.28;
const BOLT_X = PAD_X + BOLT_POSITION.x;

/**
 * Part yang dilepas ditata berjajar di sekitar cakram, seperti di atas meja kerja.
 * Pojok kanan atas dikosongkan karena di sana ada tombol.
 */
export const PIECES: Piece[] = [
  {
    id: "disc",
    component: "DISC",
    Shape: Disc,
    installed: pose([0, 0, 0]),
    removed: pose([-1.1, 0, -0.4]),
  },
  {
    id: "body",
    component: "CALIPER_BODY",
    Shape: CaliperBody,
    installed: pose([PAD_X, 0, 0]),
    removed: pose([2.55, 0.25, 0], [0.1, 2.55, 0]),
  },
  {
    id: "inner-pad",
    component: "INNER_PAD",
    Shape: InnerPad,
    installed: pose([PAD_X, 0, 0]),
    removed: pose([2.55, -1.95, 0.3], [-0.2, -0.5, QUARTER_TURN]),
  },
  {
    id: "outer-pad",
    component: "OUTER_PAD",
    Shape: OuterPad,
    installed: pose([PAD_X, 0, 0]),
    removed: pose([0.95, -1.95, 0.3], [0.2, Math.PI - 0.5, QUARTER_TURN]),
  },
  {
    id: "piston",
    component: "PISTON",
    Shape: Piston,
    installed: pose([PAD_X, 0, 0.39]),
    removed: pose([-1.95, -2, 0.3], [0.35, 2.6, 0]),
  },
  {
    id: "piston-seal",
    component: "PISTON_SEAL",
    Shape: PistonSeal,
    installed: pose([PAD_X, 0, 0.39]),
    removed: pose([-1.05, -2, 0.3], [0.35, 0.7, 0]),
  },
  {
    id: "pin",
    component: "PAD_PIN",
    Shape: PadPin,
    installed: pose([PAD_X + PIN_X, 0, 0]),
    removed: pose([-1.5, 1.95, 0.2], [0, QUARTER_TURN, 0]),
  },
  {
    id: "bolt-top",
    component: "CALIPER_BOLTS",
    Shape: CaliperBolt,
    installed: pose([BOLT_X, BOLT_POSITION.y, 0]),
    removed: pose([0.15, 2.16, 0.2], [0, QUARTER_TURN, 0]),
  },
  {
    id: "bolt-bottom",
    component: "CALIPER_BOLTS",
    Shape: CaliperBolt,
    installed: pose([BOLT_X, -BOLT_POSITION.y, 0]),
    removed: pose([0.15, 1.74, 0.2], [0, QUARTER_TURN, 0]),
  },
];

/** Piston dan seal ada di dalam bodi kaliper, jadi ikut bergerak bersamanya. */
export const INSIDE_CALIPER_BODY: ReadonlySet<Component> = new Set(["PISTON", "PISTON_SEAL"]);
