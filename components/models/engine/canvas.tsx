"use client";

import type { AssemblyProps } from "@/components/viewer/assembly";
import { ModelCanvas } from "@/components/viewer/model-canvas";
import { ENGINE } from "./model";

export default function EngineCanvas(props: AssemblyProps) {
  return <ModelCanvas model={ENGINE} {...props} />;
}
