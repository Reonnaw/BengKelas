"use client";

import { MotorcycleCanvas, type SystemPickerProps } from "@/components/models/motorcycle/canvas";
import { Scooter } from "./scooter";
import { SCOOTER_SYSTEMS } from "./systems";

export default function ScooterCanvas(props: SystemPickerProps) {
  return <MotorcycleCanvas body={<Scooter />} systems={SCOOTER_SYSTEMS} scale={0.36} {...props} />;
}
