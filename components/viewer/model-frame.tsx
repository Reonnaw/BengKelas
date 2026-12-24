"use client";

import dynamic from "next/dynamic";
import { catchError } from "next/error";
import { type ReactNode, type RefObject, useRef } from "react";
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "@/components/icons";
import { CameraContext, type CameraHandle } from "./camera-context";
import { LoadingModel, LoadingPicture } from "./loading-model";
import type { PictureProps } from "./picture";
import { changeViewMode, useViewMode } from "./view-mode";

const Picture = dynamic(() => import("./picture"), { loading: LoadingPicture });

const ModelErrorBoundary = catchError(function ModelFallback({ picture }: { picture: PictureProps }) {
  return (
    <>
      <div className="relative min-h-0 flex-1 p-3">
        <Picture {...picture} />
      </div>
      <div className="mx-4 mb-3">
        <PictureLegend {...picture} />
        <p role="alert">Model 3D tidak bisa ditampilkan di perangkat ini, jadi diganti gambar 2D.</p>
      </div>
    </>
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

type ModelFrameProps = {
  /** Pengganti model 3D di perangkat yang lemah. */
  picture: PictureProps;
  children: ReactNode;
};

/** Bingkai model 3D atau gambar 2D-nya. Kode 3D tidak dimuat selama gambar 2D yang dipilih. */
export function ModelFrame({ picture, children }: ModelFrameProps) {
  const cameraRef = useRef<CameraHandle>(null);
  const mode = useViewMode();
  const isPicture = mode === "2D";

  return (
    <div className="@container flex h-full flex-col bg-panel">
      <ModelErrorBoundary picture={picture}>
        <div className={`relative min-h-0 flex-1 ${isPicture ? "p-3" : ""}`}>
          {mode === null && <LoadingModel />}
          {isPicture && <Picture {...picture} />}
          {mode === "3D" && <CameraContext value={cameraRef}>{children}</CameraContext>}
        </div>
        <div className="mx-4 mb-3 flex shrink-0 flex-wrap items-center justify-between gap-2">
          {isPicture ? <PictureLegend {...picture} /> : <CameraButtons cameraRef={cameraRef} />}
          <button
            type="button"
            aria-label={isPicture ? "Tampilkan model 3D" : "Tampilkan gambar 2D"}
            className="ml-auto flex h-11 min-w-11 cursor-pointer items-center justify-center gap-1 rounded-base border border-line bg-white px-2.5 font-semibold hover:bg-panel"
            onClick={() => changeViewMode(isPicture ? "3D" : "2D")}
          >
            <span className="hidden @md:inline">{isPicture ? "Model" : "Gambar"}</span>
            {isPicture ? "3D" : "2D"}
          </button>
        </div>
      </ModelErrorBoundary>
    </div>
  );
}

function PictureLegend({ removed }: PictureProps) {
  return removed && removed.size > 0 && <p className="text-muted">Part yang pudar sudah dilepas.</p>;
}

/** Tombolnya membuat model bisa diputar tanpa menggeser layar. */
function CameraButtons({ cameraRef }: { cameraRef: RefObject<CameraHandle | null> }) {
  return (
    <div role="group" aria-label="Sudut pandang" className="flex divide-x divide-line rounded-base border border-line bg-white">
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
  );
}
