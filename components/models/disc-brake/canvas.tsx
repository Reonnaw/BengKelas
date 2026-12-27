"use client";

import type { Component, Motor, Tool } from "@/generated/prisma/enums";
import type { AssemblyProps } from "@/components/viewer/assembly";
import { ModelCanvas } from "@/components/viewer/model-canvas";
import { DISC_BRAKE_BY_MOTOR } from "./by-motor";
import { MeasuringTool } from "./measuring-tool";

/** Pengukuran yang baru saja dilakukan. `stepNumber` membuat gerakan alatnya diputar ulang. */
type Measurement = { component: Component; tool: Tool; stepNumber: number };

type DiscBrakeCanvasProps = Omit<AssemblyProps, "attachment"> & {
  motor?: Motor;
  measurement?: Measurement | null;
};

export default function DiscBrakeCanvas({ motor = "MATIC", measurement, ...props }: DiscBrakeCanvasProps) {
  const attachment = measurement
    ? {
        part: measurement.component,
        node: (
          <MeasuringTool
            key={measurement.stepNumber}
            component={measurement.component}
            tool={measurement.tool}
          />
        ),
      }
    : null;

  return <ModelCanvas model={DISC_BRAKE_BY_MOTOR[motor]} attachment={attachment} {...props} />;
}
