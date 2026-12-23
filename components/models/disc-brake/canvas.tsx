"use client";

import type { Component, Tool } from "@/generated/prisma/enums";
import type { AssemblyProps } from "@/components/viewer/assembly";
import { ModelCanvas } from "@/components/viewer/model-canvas";
import { MeasuringTool } from "./measuring-tool";
import { DISC_BRAKE } from "./model";

/** Pengukuran yang baru saja dilakukan. `stepNumber` membuat gerakan alatnya diputar ulang. */
type Measurement = { component: Component; tool: Tool; stepNumber: number };

type DiscBrakeCanvasProps = Omit<AssemblyProps, "attachment"> & {
  measurement?: Measurement | null;
};

export default function DiscBrakeCanvas({ measurement, ...props }: DiscBrakeCanvasProps) {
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

  return <ModelCanvas model={DISC_BRAKE} attachment={attachment} {...props} />;
}
