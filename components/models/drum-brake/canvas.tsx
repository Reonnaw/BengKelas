"use client";

import type { AssemblyProps } from "@/components/viewer/assembly";
import { ModelCanvas } from "@/components/viewer/model-canvas";
import { DRUM_BRAKE } from "./model";

export default function DrumBrakeCanvas(props: AssemblyProps) {
  return <ModelCanvas model={DRUM_BRAKE} {...props} />;
}
