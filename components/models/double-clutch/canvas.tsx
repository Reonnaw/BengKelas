"use client";

import type { AssemblyProps } from "@/components/viewer/assembly";
import { ModelCanvas } from "@/components/viewer/model-canvas";
import { DOUBLE_CLUTCH } from "./model";

export default function DoubleClutchCanvas(props: AssemblyProps) {
  return <ModelCanvas model={DOUBLE_CLUTCH} {...props} />;
}
