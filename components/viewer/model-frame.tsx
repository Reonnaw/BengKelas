"use client";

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
import { CameraContext, type CameraHandle } from "./camera-context";

const ModelErrorBoundary = catchError(function ModelFallback() {
  return (
    <p role="alert" className="flex h-full items-center p-4">
      Model 3D tidak bisa ditampilkan di perangkat ini. Pakai daftar part dan tombol di bawah.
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

/** Bingkai kanvas 3D. Tombolnya membuat model bisa diputar tanpa menggeser layar. */
export function ModelFrame({ children }: { children: ReactNode }) {
  const cameraRef = useRef<CameraHandle>(null);

  return (
    <div className="flex h-full flex-col bg-panel">
      <ModelErrorBoundary>
        <div className="relative min-h-0 flex-1">
          <CameraContext value={cameraRef}>{children}</CameraContext>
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
      </ModelErrorBoundary>
    </div>
  );
}
