"use client";

import type { AssemblyProps } from "@/components/viewer/assembly";
import { ModelCanvas } from "@/components/viewer/model-canvas";
import { CLUTCH } from "./model";

export default function ClutchCanvas(props: AssemblyProps) {
  return <ModelCanvas model={CLUTCH} {...props} />;
}
