"use client";

import type { Ref } from "react";
import type { AssemblyProps } from "./assembly";
import { BrakeScene } from "./brake-scene";
import { CameraControls, type CameraHandle } from "./camera-controls";

export type InteractiveCanvasProps = AssemblyProps & { cameraRef: Ref<CameraHandle> };

export default function InteractiveCanvas({ cameraRef, ...assembly }: InteractiveCanvasProps) {
  return (
    <BrakeScene {...assembly}>
      <CameraControls handleRef={cameraRef} />
    </BrakeScene>
  );
}
