"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { AssemblyProps } from "@/components/viewer/assembly";
import type { SystemId } from "@/lib/guide/types";

const LoadingModel = () => (
  <p role="status" className="p-4 text-muted">
    Memuat model 3D...
  </p>
);

// Kanvas hanya bisa dibuat di peramban, dan tiap model dimuat saat halamannya dibuka.
export const DiscBrakeCanvas = dynamic(() => import("./disc-brake/canvas"), { ssr: false, loading: LoadingModel });
const DrumBrakeCanvas = dynamic(() => import("./drum-brake/canvas"), { ssr: false, loading: LoadingModel });
const CvtCanvas = dynamic(() => import("./cvt/canvas"), { ssr: false, loading: LoadingModel });
const EngineCanvas = dynamic(() => import("./engine/canvas"), { ssr: false, loading: LoadingModel });
export const ScooterCanvas = dynamic(() => import("./scooter/canvas"), { ssr: false, loading: LoadingModel });

export const SYSTEM_CANVASES: Record<SystemId, ComponentType<AssemblyProps>> = {
  DISC_BRAKE: DiscBrakeCanvas,
  DRUM_BRAKE: DrumBrakeCanvas,
  CVT: CvtCanvas,
  ENGINE: EngineCanvas,
};
