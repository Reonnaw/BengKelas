import { type BufferGeometry, SphereGeometry } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { Finish } from "@/components/viewer/finish";
import { hull, plate, roundedShape, type Station, turned } from "@/components/viewer/geometry";

// Bentuk yang dipakai semua motor. Satuannya desimeter. Titik nol ada di poros roda depan,
// motor menghadap ke x negatif, dan z positif adalah sisi kiri motor.

export const WHEEL_RADIUS = 2.5;

export type Item = readonly [finish: Finish, geometry: BufferGeometry];
export type MergedParts = { finish: Finish; geometry: BufferGeometry }[];

/** Benda dengan bahan yang sama digabung supaya HP cukup menggambar beberapa benda saja. */
export function mergeByFinish(items: readonly Item[]): MergedParts {
  const finishes = [...new Set(items.map(([finish]) => finish))];
  return finishes.map((finish) => ({
    finish,
    geometry: mergeGeometries(
      items
        .filter((item) => item[0] === finish)
        .map(([, shape]) => (shape.index ? shape.toNonIndexed() : shape)),
    ),
  }));
}

export function box(width: number, height: number, depth: number, radius = 0.06) {
  const [x, y] = [width / 2, height / 2];
  return plate(roundedShape([[-x, -y], [x, -y], [x, y], [-x, y]], radius), -depth / 2, depth / 2, 0.02);
}

export const ellipsoid = (x: number, y: number, z: number) => new SphereGeometry(1, 40, 24).scale(x, y, z);
export const bothSides = <T,>(create: (side: 1 | -1) => T) => [create(1), create(-1)];

/** Ban dan pelek palang lima. Dipakai untuk roda depan dan belakang. */
function createWheel(): MergedParts {
  const spoke = roundedShape(
    [[0.24, -0.15], [0.9, -0.11], [1.66, -0.42], [1.66, -0.2], [1.16, 0], [1.66, 0.2], [1.66, 0.42], [0.9, 0.11], [0.24, 0.15]],
    0.06,
  );
  const spokes = [0, 1, 2, 3, 4].map(
    (i) => ["castMetal", plate(spoke, -0.13, 0.13, 0.04).rotateZ((i / 5) * Math.PI * 2 + 0.3)] as const,
  );
  return mergeByFinish([
    ["rubber", turned([[1.8, -0.25], [1.93, -0.37], [2.12, -0.42], [2.28, -0.39], [2.36, -0.33]], 96)],
    ["rubber", turned([[2.36, 0.33], [2.28, 0.39], [2.12, 0.42], [1.93, 0.37], [1.8, 0.25]], 96)],
    ["tyre", turned([[2.35, -0.34], [2.43, -0.24], [2.485, -0.12], [2.5, 0], [2.485, 0.12], [2.43, 0.24], [2.35, 0.34]], 96)],
    [
      "castMetal",
      turned(
        [
          [1.6, -0.1], [1.66, -0.24], [1.78, -0.32], [1.85, -0.31], [1.85, -0.26], [1.74, -0.2], [1.74, 0.2],
          [1.85, 0.26], [1.85, 0.31], [1.78, 0.32], [1.66, 0.24], [1.6, 0.1], [1.6, -0.1],
        ],
        96,
      ),
    ],
    ["castMetal", turned([[0.12, -0.44], [0.3, -0.44], [0.36, -0.3], [0.36, 0.3], [0.3, 0.44], [0.12, 0.44]], 40)],
    ...spokes,
  ]);
}

/** Penampang yang ditulis dari bawah ke atas: [tinggi, titik tengah, ke depan, ke belakang, ke samping]. */
export function standing(rows: [height: number, x: number, front: number, back: number, side: number][], squareness?: number, detail?: number) {
  const stations = rows.map(
    ([height, x, front, back, side]): Station => ({ at: [height, -x], up: front, down: back, side }),
  );
  return hull(stations, squareness, detail).rotateZ(Math.PI / 2);
}

/** Penampang yang ditulis dari depan ke belakang: [x, tinggi, ke atas, ke bawah, ke samping]. */
export function lying(rows: [x: number, y: number, up: number, down: number, side: number][], squareness?: number) {
  return hull(
    rows.map(([x, y, up, down, side]): Station => ({ at: [x, y], up, down, side })),
    squareness,
  );
}

export const WHEEL = createWheel();
