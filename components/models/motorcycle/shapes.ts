import { type BufferGeometry, Shape, SphereGeometry, Vector3 } from "three";
import { LoftGeometry } from "three/addons/geometries/LoftGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { Finish } from "@/components/viewer/finish";
import { coil, hexagon, hull, plate, roundedShape, type Station, tube, turned } from "@/components/viewer/geometry";

// Bentuk yang dipakai semua motor. Satuannya desimeter. Titik nol ada di poros roda depan,
// motor menghadap ke x negatif, dan z positif adalah sisi kiri motor.

export const WHEEL_RADIUS = 2.5;

export type Item = readonly [finish: Finish, geometry: BufferGeometry];
export type MergedParts = { finish: Finish; geometry: BufferGeometry }[];
type Side = 1 | -1;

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

/** Memindahkan sekumpulan benda sekaligus. */
export function moved(items: Item[], move: (shape: BufferGeometry) => BufferGeometry) {
  return items.map(([finish, shape]): Item => [finish, move(shape)]);
}

export function box(width: number, height: number, depth: number, radius = 0.06) {
  const [x, y] = [width / 2, height / 2];
  return plate(roundedShape([[-x, -y], [x, -y], [x, y], [-x, y]], radius), -depth / 2, depth / 2, 0.02);
}

export type Point = { x: number; y: number };

/** Tutup mesin lonjong. Kedua ujungnya bulat dan boleh berbeda besarnya. */
export const cover = (from: Point, to: Point, radius: number, endRadius: number) =>
  new Shape()
    .absarc(from.x, from.y, radius, Math.PI / 2, Math.PI * 1.5, false)
    .absarc(to.x, to.y, endRadius, -Math.PI / 2, Math.PI / 2, false)
    .closePath();

export const ellipsoid = (x: number, y: number, z: number) => new SphereGeometry(1, 40, 24).scale(x, y, z);
export const upright = (shape: BufferGeometry) => shape.rotateX(-Math.PI / 2);
export const bothSides = <T,>(create: (side: Side) => T) => [create(1), create(-1)];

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

/** Ban, pelek, dan tromol tengah. Jari-jarinya berbeda di tiap motor. */
export function createWheel(spokes: Item[]): MergedParts {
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

type Fork = {
  /** Kemiringan dari garis tegak, dalam radian. */
  rake: number;
  /** Panjang tabung bawah dan ujung tabung atas, diukur dari poros roda. */
  lower: number;
  upper: number;
  spread: number;
};

/** Garpu teleskopik, dari poros roda sampai masuk ke bodi depan. */
export function createFork({ rake, lower, upper, spread }: Fork): Item[] {
  return bothSides((side): Item[] => {
    const place = (shape: BufferGeometry) => upright(shape).translate(0, 0, spread * side).rotateZ(-rake);
    return [
      [
        "castMetal",
        place(
          turned(
            [
              [0, -0.42], [0.16, -0.42], [0.2, -0.34], [0.2, lower - 0.4], [0.24, lower - 0.36], [0.24, lower - 0.04],
              [0.2, lower], [0, lower],
            ],
            32,
          ),
        ),
      ],
      ["chrome", place(turned([[0.145, lower], [0.145, upper]], 32))],
      ["castMetal", turned([[0, -0.2], [0.24, -0.2], [0.26, -0.16], [0.26, 0.16], [0.24, 0.2], [0, 0.2]], 32).translate(0, 0, spread * side)],
      ["darkSteel", hexagon(0.15, -0.07, 0.07).translate(0, 0, (spread + 0.26) * side)],
    ];
  }).flat();
}

/** Spatbor: lembar melengkung yang mengikuti ban dan meruncing di ujung depan. Sudutnya dalam radian. */
export function createFender(radius: number, width: number, from: number, to: number): BufferGeometry {
  const sections = Array.from({ length: 41 }, (_, i) => {
    const progress = i / 40;
    const angle = from + (to - from) * progress;
    const reach = width * (1 - Math.max(0, progress - 0.7) ** 2 * 7.5);
    const outline = Array.from({ length: 11 }, (_, j) => (j / 10 - 0.5) * Math.PI);
    const at = (bend: number, inset: number) => {
      const distance = radius + 0.3 * Math.cos(bend) - inset;
      return new Vector3(Math.cos(angle) * distance, Math.sin(angle) * distance, Math.sin(bend) * (reach - inset));
    };
    return [...outline.map((bend) => at(bend, 0)), ...outline.toReversed().map((bend) => at(bend, 0.05))];
  });
  return new LoftGeometry(sections, { capStart: true, capEnd: true });
}

/** Setang, gagang, dan spion. Titik nolnya di tengah setang. Tuas hanya ada di sisi yang disebut. */
export function createGrips(levers: readonly Side[]): Item[] {
  return bothSides((side): Item[] => [
    ["darkSteel", tube([[0, 0, 0.9 * side], [0.07, 0.1, 1.9 * side], [0.4, 0.06, 3.35 * side]], 0.11)],
    ["rubber", tube([[0.1, 0.1, 2.1 * side], [0.25, 0.08, 2.7 * side], [0.4, 0.06, 3.32 * side]], 0.175)],
    ["steel", turned([[0, -0.08], [0.17, -0.08], [0.17, 0.08], [0, 0.08]], 24).translate(0.41, 0.06, 3.4 * side)],
    ["plastic", ellipsoid(0.24, 0.24, 0.28).translate(0.03, 0.08, 1.72 * side)],
    ["darkSteel", tube([[0, 0.23, 1.5 * side], [0, 0.78, 1.75 * side], [-0.05, 1.13, 2.25 * side]], 0.055)],
    ["plastic", ellipsoid(0.16, 0.44, 0.68).rotateX(-0.12 * side).translate(-0.03, 1.3, 2.5 * side)],
    ["glass", ellipsoid(0.05, 0.38, 0.6).rotateX(-0.12 * side).translate(0.1, 1.3, 2.5 * side)],
    ...(levers.includes(side)
      ? [["steel", tube([[-0.13, 0.04, 1.75 * side], [-0.33, -0.04, 2.2 * side], [-0.21, -0.12, 2.8 * side], [-0.03, -0.14, 3.35 * side]], 0.065)] as const]
      : []),
  ]).flat();
}

/** Peredam kejut yang berdiri tegak, berpusat di titik nol. */
export function createShockAbsorber(): Item[] {
  return [
    ["chrome", upright(turned([[0, -1.3], [0.09, -1.3], [0.09, 1.5], [0, 1.5]], 20))],
    ["castMetal", upright(turned([[0, -1.55], [0.19, -1.55], [0.19, -0.75], [0, -0.75]], 24))],
    ["steel", upright(coil(0.3, 2.1, 7.5, 0.055).translate(0, 0, 0.25))],
  ];
}
