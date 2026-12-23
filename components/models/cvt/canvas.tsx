"use client";

import type { AssemblyProps } from "@/components/viewer/assembly";
import { ModelCanvas } from "@/components/viewer/model-canvas";
import { CVT } from "./model";

export default function CvtCanvas(props: AssemblyProps) {
  return <ModelCanvas model={CVT} {...props} />;
}
