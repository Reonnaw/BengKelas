"use client";

import { MotorcycleCanvas, type SystemPickerProps } from "@/components/models/motorcycle/canvas";
import { SPORT_SYSTEMS } from "./systems";
import { Sport } from "./sport";

export default function SportCanvas(props: SystemPickerProps) {
  return <MotorcycleCanvas body={<Sport />} systems={SPORT_SYSTEMS} scale={0.325} {...props} />;
}
