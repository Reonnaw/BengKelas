import { CRANK_Y } from "@/components/models/engine/shapes";

type Point = { x: number; y: number };

type EnginePlace = { crank: Point; tilt: number; scale: number };

/** Mesin diletakkan supaya poros engkolnya tepat di `crank`, lalu silindernya dimiringkan ke depan. */
export function placeEngine({ crank, tilt, scale }: EnginePlace) {
  const drop = CRANK_Y * scale;
  return {
    position: [crank.x + Math.sin(tilt) * drop, crank.y - Math.cos(tilt) * drop, 0] as const,
    rotation: [0, 0, tilt] as const,
    scale,
  };
}

type ShaftsPlace = {
  side: "left" | "right" | "inside";
  front: Point;
  rear: Point;
  z: number;
  /** Jarak kedua poros di modelnya sendiri. */
  distance: number;
};

/**
 * Model yang punya dua poros. Ukurannya disamakan dengan jarak kedua poros itu di motor.
 * Model di sisi kiri dan kanan menghadap ke luar. Model di dalam mesin porosnya melintang.
 */
export function placeShafts({ side, front, rear, z, distance }: ShaftsPlace) {
  const [width, height] = [rear.x - front.x, rear.y - front.y];
  const slope = Math.atan2(height, width);
  const rotations = {
    left: [0, 0, slope],
    right: [0, Math.PI, -slope],
    inside: [-Math.PI / 2, -slope, -Math.PI / 2],
  } as const;
  return {
    position: [(front.x + rear.x) / 2, (front.y + rear.y) / 2, z] as const,
    rotation: rotations[side],
    scale: Math.hypot(width, height) / distance,
  };
}
