"use client";

import dynamic from "next/dynamic";
import { catchError } from "next/error";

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

export function BrakeView() {
  return (
    <div className="h-full bg-panel">
      <BrakeErrorBoundary>
        <BrakeCanvas />
      </BrakeErrorBoundary>
    </div>
  );
}
