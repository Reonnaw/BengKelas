"use client";

import type { AssemblyProps } from "@/components/viewer/assembly";
import { ModelCanvas } from "@/components/viewer/model-canvas";
import { GEARBOX } from "./model";

export default function GearboxCanvas(props: AssemblyProps) {
  return <ModelCanvas model={GEARBOX} {...props} />;
}
