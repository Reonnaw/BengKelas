"use client";

import dynamic from "next/dynamic";

const LoadingModel = () => (
  <p role="status" className="p-4 text-muted">
    Memuat model 3D...
  </p>
);

// Kanvas hanya bisa dibuat di peramban, dan tiap model dimuat saat halamannya dibuka.
export const DiscBrakeCanvas = dynamic(() => import("./disc-brake/canvas"), { ssr: false, loading: LoadingModel });
