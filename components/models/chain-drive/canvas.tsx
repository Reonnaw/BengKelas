"use client";

import type { AssemblyProps } from "@/components/viewer/assembly";
import { ModelCanvas } from "@/components/viewer/model-canvas";
import { CHAIN_DRIVE } from "./model";

export default function ChainDriveCanvas(props: AssemblyProps) {
  return <ModelCanvas model={CHAIN_DRIVE} {...props} />;
}
