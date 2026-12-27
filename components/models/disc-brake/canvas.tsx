"use client";

import { useMemo } from "react";
import type { Component, Motor, Tool } from "@/generated/prisma/enums";
import type { AssemblyProps } from "@/components/viewer/assembly";
import { ModelCanvas } from "@/components/viewer/model-canvas";
import type { VisiblePads } from "@/lib/brake";
import { DISC_BRAKE_BY_MOTOR, withPads } from "./by-motor";
import { MeasuringTool } from "./measuring-tool";

/** Pengukuran yang baru saja dilakukan. `stepNumber` membuat gerakan alatnya diputar ulang. */
type Measurement = { component: Component; tool: Tool; stepNumber: number };

type DiscBrakeCanvasProps = Omit<AssemblyProps, "attachment"> & {
  motor?: Motor;
  /** Kosong berarti kampas bekas yang masih bagus. */
  pads?: VisiblePads;
  measurement?: Measurement | null;
};

export default function DiscBrakeCanvas({ motor = "MATIC", pads, measurement, ...props }: DiscBrakeCanvasProps) {
  const model = useMemo(() => withPads(DISC_BRAKE_BY_MOTOR[motor], pads ?? {}), [motor, pads]);
  const attachment = measurement
    ? {
        part: measurement.component,
        node: (
          <MeasuringTool
            key={measurement.stepNumber}
            component={measurement.component}
            tool={measurement.tool}
            pads={pads}
          />
        ),
      }
    : null;

  return <ModelCanvas model={model} attachment={attachment} {...props} />;
}
