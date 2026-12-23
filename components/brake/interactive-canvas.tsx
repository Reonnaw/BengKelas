"use client";

import type { Ref } from "react";
import type { Component, Tool } from "@/generated/prisma/enums";
import type { AssemblyProps } from "./assembly";
import { BrakeScene } from "./brake-scene";
import { CameraControls, type CameraHandle } from "./camera-controls";
import { MeasuringTool } from "./measuring-tool";

/** Pengukuran yang baru saja dilakukan. `stepNumber` membuat gerakan alatnya diputar ulang. */
export type Measurement = { component: Component; tool: Tool; stepNumber: number };

export type InteractiveCanvasProps = Omit<AssemblyProps, "attachment"> & {
  measurement?: Measurement | null;
  cameraRef: Ref<CameraHandle>;
};

export default function InteractiveCanvas({ measurement, cameraRef, ...assembly }: InteractiveCanvasProps) {
  const attachment = measurement
    ? {
        component: measurement.component,
        node: (
          <MeasuringTool
            key={measurement.stepNumber}
            component={measurement.component}
            tool={measurement.tool}
          />
        ),
      }
    : null;

  return (
    <BrakeScene {...assembly} attachment={attachment}>
      <CameraControls handleRef={cameraRef} />
    </BrakeScene>
  );
}
