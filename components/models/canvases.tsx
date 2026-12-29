"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { AssemblyProps } from "@/components/viewer/assembly";
import type { SystemPickerProps } from "@/components/models/motorcycle/canvas";
import { LoadingModel } from "@/components/viewer/loading-model";
import type { MotorId, SystemId } from "@/lib/guide/types";

// Kanvas hanya bisa dibuat di peramban, dan tiap model dimuat saat halamannya dibuka.
export const DiscBrakeCanvas = dynamic(() => import("./disc-brake/canvas"), { ssr: false, loading: LoadingModel });
export const WearCanvas = dynamic(() => import("./disc-brake/wear-canvas"), { ssr: false, loading: LoadingModel });
const DrumBrakeCanvas = dynamic(() => import("./drum-brake/canvas"), { ssr: false, loading: LoadingModel });
const CvtCanvas = dynamic(() => import("./cvt/canvas"), { ssr: false, loading: LoadingModel });
const EngineCanvas = dynamic(() => import("./engine/canvas"), { ssr: false, loading: LoadingModel });
const ClutchCanvas = dynamic(() => import("./clutch/canvas"), { ssr: false, loading: LoadingModel });
const DoubleClutchCanvas = dynamic(() => import("./double-clutch/canvas"), { ssr: false, loading: LoadingModel });
const GearboxCanvas = dynamic(() => import("./gearbox/canvas"), { ssr: false, loading: LoadingModel });
const ChainDriveCanvas = dynamic(() => import("./chain-drive/canvas"), { ssr: false, loading: LoadingModel });
const ScooterCanvas = dynamic(() => import("./scooter/canvas"), { ssr: false, loading: LoadingModel });
const UnderboneCanvas = dynamic(() => import("./underbone/canvas"), { ssr: false, loading: LoadingModel });
const SportCanvas = dynamic(() => import("./sport/canvas"), { ssr: false, loading: LoadingModel });

export const SYSTEM_CANVASES: Record<SystemId, ComponentType<AssemblyProps & { motor?: MotorId }>> = {
  DISC_BRAKE: DiscBrakeCanvas,
  DRUM_BRAKE: DrumBrakeCanvas,
  CVT: CvtCanvas,
  ENGINE: EngineCanvas,
  CLUTCH: ClutchCanvas,
  DOUBLE_CLUTCH: DoubleClutchCanvas,
  GEARBOX: GearboxCanvas,
  CHAIN_DRIVE: ChainDriveCanvas,
};

export const MOTOR_CANVASES: Record<MotorId, ComponentType<SystemPickerProps>> = {
  MATIC: ScooterCanvas,
  MANUAL: UnderboneCanvas,
  KOPLING: SportCanvas,
};
