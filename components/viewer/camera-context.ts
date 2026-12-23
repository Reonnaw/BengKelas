import { createContext, type Ref } from "react";

export type CameraHandle = {
  orbit: (horizontal: number, vertical: number) => void;
  zoom: (factor: number) => void;
};

/** Menghubungkan tombol di luar kanvas dengan kamera di dalam kanvas. */
export const CameraContext = createContext<Ref<CameraHandle>>(null);
