"use client";

import { Assembly, type AssemblyProps } from "./assembly";
import { CameraControls } from "./camera-controls";
import type { Model } from "./model";
import { Stage } from "./stage";

/** Satu model yang bisa diputar, diperbesar, dan diketuk part-nya. */
export function ModelCanvas({ model, ...assembly }: AssemblyProps & { model: Model }) {
  return (
    <Stage>
      <Assembly model={model} {...assembly} />
      <CameraControls />
    </Stage>
  );
}
