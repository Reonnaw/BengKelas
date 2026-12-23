"use client";

import dynamic from "next/dynamic";
import { catchError } from "next/error";
import { type ReactNode, useRef } from "react";
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "@/components/icons";
import type { CameraHandle } from "./camera-controls";
import type { InteractiveCanvasProps } from "./interactive-canvas";

const InteractiveCanvas = dynamic(() => import("./interactive-canvas"), {
  ssr: false,
  loading: () => (
    <p role="status" className="p-4 text-muted">
      Memuat rem 3D...
    </p>
  ),
});

const BrakeErrorBoundary = catchError(function BrakeFallback() {
  return (
    <p role="alert" className="flex h-full items-center p-4">
      Rem 3D tidak bisa ditampilkan di perangkat ini. Pakai daftar komponen dan tombol di bawah.
    </p>
  );
});

const ORBIT_STEP = Math.PI / 8;

const CAMERA_BUTTONS: { icon: ReactNode; label: string; move: (camera: CameraHandle) => void }[] = [
  { icon: <ArrowLeftIcon />, label: "Putar ke kiri", move: (camera) => camera.orbit(-ORBIT_STEP, 0) },
  { icon: <ArrowRightIcon />, label: "Putar ke kanan", move: (camera) => camera.orbit(ORBIT_STEP, 0) },
  { icon: <ArrowUpIcon />, label: "Lihat dari atas", move: (camera) => camera.orbit(0, -ORBIT_STEP) },
  { icon: <ArrowDownIcon />, label: "Lihat dari bawah", move: (camera) => camera.orbit(0, ORBIT_STEP) },
  { icon: <ZoomInIcon />, label: "Perbesar", move: (camera) => camera.zoom(0.85) },
  { icon: <ZoomOutIcon />, label: "Perkecil", move: (camera) => camera.zoom(1 / 0.85) },
];

export function BrakeView(props: Omit<InteractiveCanvasProps, "cameraRef">) {
  const cameraRef = useRef<CameraHandle>(null);

  return (
    <div className="flex h-full flex-col bg-panel">
      <BrakeErrorBoundary>
        <div className="min-h-0 flex-1">
          <InteractiveCanvas {...props} cameraRef={cameraRef} />
        </div>
        <div role="group" aria-label="Sudut pandang" className="mx-4 mb-3 flex w-fit shrink-0 divide-x divide-line rounded-base border border-line bg-white">
          {CAMERA_BUTTONS.map(({ icon, label, move }) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              title={label}
              className="flex size-11 cursor-pointer items-center justify-center hover:bg-panel"
              onClick={() => cameraRef.current && move(cameraRef.current)}
            >
              {icon}
            </button>
          ))}
        </div>
      </BrakeErrorBoundary>
    </div>
  );
}
