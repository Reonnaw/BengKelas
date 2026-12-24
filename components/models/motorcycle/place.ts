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

type ShaftPlace = { front: Point; rear: Point; z: number; distance: number };

/** Model dua poros di sisi kanan motor, dengan jarak porosnya disamakan dengan jarak poros di motor. */
export function placeOnRight({ front, rear, z, distance }: ShaftPlace) {
  const [width, height] = [rear.x - front.x, rear.y - front.y];
  return {
    position: [(front.x + rear.x) / 2, (front.y + rear.y) / 2, z] as const,
    rotation: [0, Math.PI, -Math.atan2(height, width)] as const,
    scale: Math.hypot(width, height) / distance,
  };
}
