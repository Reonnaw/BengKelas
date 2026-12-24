"use client";

import { MotorcycleCanvas, type SystemPickerProps } from "@/components/models/motorcycle/canvas";
import { UNDERBONE_SYSTEMS } from "./systems";
import { Underbone } from "./underbone";

export default function UnderboneCanvas(props: SystemPickerProps) {
  return <MotorcycleCanvas body={<Underbone />} systems={UNDERBONE_SYSTEMS} scale={0.335} {...props} />;
}
