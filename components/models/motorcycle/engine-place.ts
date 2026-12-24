import { CRANK_Y } from "@/components/models/engine/shapes";

type EnginePlace = { crank: { x: number; y: number }; tilt: number; scale: number };

/** Mesin diletakkan supaya poros engkolnya tepat di `crank`, lalu silindernya dimiringkan ke depan. */
export function placeEngine({ crank, tilt, scale }: EnginePlace) {
  const drop = CRANK_Y * scale;
  return {
    position: [crank.x + Math.sin(tilt) * drop, crank.y - Math.cos(tilt) * drop, 0] as const,
    rotation: [0, 0, tilt] as const,
    scale,
  };
}
