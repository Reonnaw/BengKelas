"use client";

import dynamic from "next/dynamic";
import { catchError } from "next/error";
import { useRef } from "react";
import type { Component } from "@/generated/prisma/enums";
import type { CameraHandle } from "./camera-controls";

const BrakeCanvas = dynamic(() => import("./brake-canvas"), {
  ssr: false,
  loading: () => (
    <p role="status" className="p-4 text-muted">
      Memuat rem 3D...
    </p>
  ),
});

const BrakeErrorBoundary = catchError(function BrakeFallback() {
  return (
    <p role="alert" className="p-4">
      Rem 3D tidak bisa ditampilkan di perangkat ini. Pakai daftar komponen dan tombol di bawah.
    </p>
  );
});

const ORBIT_STEP = Math.PI / 8;

const CAMERA_BUTTONS: { symbol: string; label: string; move: (camera: CameraHandle) => void }[] = [
  { symbol: "←", label: "Putar ke kiri", move: (camera) => camera.orbit(-ORBIT_STEP, 0) },
  { symbol: "→", label: "Putar ke kanan", move: (camera) => camera.orbit(ORBIT_STEP, 0) },
  { symbol: "↑", label: "Lihat dari atas", move: (camera) => camera.orbit(0, -ORBIT_STEP) },
  { symbol: "↓", label: "Lihat dari bawah", move: (camera) => camera.orbit(0, ORBIT_STEP) },
  { symbol: "+", label: "Perbesar", move: (camera) => camera.zoom(0.85) },
  { symbol: "−", label: "Perkecil", move: (camera) => camera.zoom(1 / 0.85) },
];

type BrakeViewProps = {
  selected: Component;
  onSelect: (component: Component) => void;
};

export function BrakeView({ selected, onSelect }: BrakeViewProps) {
  const cameraRef = useRef<CameraHandle>(null);

  return (
    <div className="relative h-full bg-panel">
      <BrakeErrorBoundary>
        <BrakeCanvas selected={selected} onSelect={onSelect} cameraRef={cameraRef} />
        <div role="group" aria-label="Sudut pandang" className="absolute bottom-2 left-4 flex gap-1">
          {CAMERA_BUTTONS.map(({ symbol, label, move }) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              title={label}
              className="size-11 cursor-pointer rounded-base border border-muted bg-white text-xl"
              onClick={() => cameraRef.current && move(cameraRef.current)}
            >
              {symbol}
            </button>
          ))}
        </div>
      </BrakeErrorBoundary>
    </div>
  );
}
