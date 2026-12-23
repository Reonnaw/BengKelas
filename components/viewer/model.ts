import type { ComponentType } from "react";
import { Euler, Quaternion, Vector3 } from "three";

type Triple = [x: number, y: number, z: number];

export type Pose = { position: Vector3; rotation: Quaternion };

/** Satu benda di layar. Satu part bisa terdiri dari beberapa benda, misalnya dua baut kaliper. */
export type Piece<Part extends string = string> = {
  id: string;
  part: Part;
  Shape: ComponentType<{ isNew: boolean }>;
  installed: Pose;
  removed: Pose;
  /** Part yang membawa benda ini selama belum dilepas, misalnya piston di dalam bodi kaliper. */
  inside?: Part;
};

type Placement = { scale: number; position: Vector3 };

export type Model<Part extends string = string> = {
  pieces: readonly Piece<Part>[];
  /** Model yang utuh diperbesar supaya tidak terlihat kecil saat belum ada part di sekelilingnya. */
  whole: Placement;
  apart: Placement;
};

export function pose(position: Triple, rotation: Triple = [0, 0, 0]): Pose {
  return {
    position: new Vector3(...position),
    rotation: new Quaternion().setFromEuler(new Euler(...rotation)),
  };
}

export function placement(scale: number, position: Triple): Placement {
  return { scale, position: new Vector3(...position) };
}
