import { type BufferGeometry, Shape, SphereGeometry, Vector3 } from "three";
import { LoftGeometry } from "three/addons/geometries/LoftGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { Finish } from "@/components/viewer/finish";
import {
  coil,
  hexagon,
  hull,
  plate,
  roundedShape,
  type Station,
  tube,
  turned,
} from "@/components/viewer/geometry";

// BELUM DIVERIFIKASI: bentuk umum motor matic, bukan salinan satu merek.
// Satuannya desimeter. Titik nol ada di poros roda depan, motor menghadap ke x negatif,
// dan z positif adalah sisi kiri motor, tempat CVT.

export const WHEELBASE = 12.56;
export const REAR_AXLE_Y = 0.09;
export const WHEEL_RADIUS = 2.5;
export const REAR_WHEEL_SCALE = 1.036;
export const GROUND_Y = -WHEEL_RADIUS;
/** Poros engkol dan poros puli belakang CVT. */
export const CRANK_X = 8.95;
export const DRIVEN_X = 10.84;
/** Kemiringan garpu depan dari garis tegak. */
const RAKE = (26.5 / 180) * Math.PI;

type Item = readonly [finish: Finish, geometry: BufferGeometry];
type MergedParts = { finish: Finish; geometry: BufferGeometry }[];

/** Benda dengan bahan yang sama digabung supaya HP cukup menggambar beberapa benda saja. */
function mergeByFinish(items: readonly Item[]): MergedParts {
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

function box(width: number, height: number, depth: number, radius = 0.06) {
  const [x, y] = [width / 2, height / 2];
  return plate(roundedShape([[-x, -y], [x, -y], [x, y], [-x, y]], radius), -depth / 2, depth / 2, 0.02);
}

const ellipsoid = (x: number, y: number, z: number) => new SphereGeometry(1, 40, 24).scale(x, y, z);
const bothSides = <T,>(create: (side: 1 | -1) => T) => [create(1), create(-1)];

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

/** Garpu, dari poros roda sampai masuk ke bodi depan. */
function createFork(): Item[] {
  const upright = (shape: BufferGeometry) => shape.rotateX(-Math.PI / 2);
  return bothSides((side): Item[] => {
    const place = (shape: BufferGeometry) =>
      shape.translate(0, 0, 0.94 * side).rotateZ(-RAKE);
    return [
      ["castMetal", place(upright(turned([[0, -0.42], [0.16, -0.42], [0.2, -0.34], [0.2, 2.5], [0.24, 2.54], [0.24, 2.86], [0.2, 2.9], [0, 2.9]], 32)))],
      ["chrome", place(upright(turned([[0.145, 2.9], [0.145, 5.4]], 32)))],
      ["castMetal", turned([[0, -0.2], [0.24, -0.2], [0.26, -0.16], [0.26, 0.16], [0.24, 0.2], [0, 0.2]], 32).translate(0, 0, 0.94 * side)],
      ["darkSteel", hexagon(0.15, -0.07, 0.07).translate(0, 0, 1.2 * side)],
    ];
  }).flat();
}

/** Spatbor depan: lembar melengkung yang mengikuti ban dan meruncing di ujung depan. */
function createFender(): Item {
  const [from, to] = [-0.12, Math.PI * 0.86];
  const sections = Array.from({ length: 41 }, (_, i) => {
    const progress = i / 40;
    const angle = from + (to - from) * progress;
    const width = 0.66 * (1 - Math.max(0, progress - 0.7) ** 2 * 7.5);
    const outline = Array.from({ length: 11 }, (_, j) => (j / 10 - 0.5) * Math.PI);
    const at = (bend: number, inset: number) => {
      const radius = 2.52 + 0.3 * Math.cos(bend) - inset;
      return new Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, Math.sin(bend) * (width - inset));
    };
    return [...outline.map((bend) => at(bend, 0)), ...outline.toReversed().map((bend) => at(bend, 0.05))];
  });
  return ["paint", new LoftGeometry(sections, { capStart: true, capEnd: true })];
}

/** Penampang yang ditulis dari bawah ke atas: [tinggi, titik tengah, ke depan, ke belakang, ke samping]. */
function standing(rows: [height: number, x: number, front: number, back: number, side: number][], squareness?: number, detail?: number) {
  const stations = rows.map(
    ([height, x, front, back, side]): Station => ({ at: [height, -x], up: front, down: back, side }),
  );
  return hull(stations, squareness, detail).rotateZ(Math.PI / 2);
}

/** Penampang yang ditulis dari depan ke belakang: [x, tinggi, ke atas, ke bawah, ke samping]. */
function lying(rows: [x: number, y: number, up: number, down: number, side: number][], squareness?: number) {
  return hull(
    rows.map(([x, y, up, down, side]): Station => ({ at: [x, y], up, down, side })),
    squareness,
  );
}

function createFront(): Item[] {
  return [
    [
      "paint",
      standing([
        [0.1, 4.1, 0.2, 0.2, 1.5], [1, 3.8, 0.5, 0.25, 1.78], [2.1, 3.5, 0.82, 0.25, 1.92], [3.1, 3.2, 1.2, 0.3, 2],
        [3.9, 3.05, 1.42, 0.35, 1.94], [4.7, 3.1, 1.34, 0.4, 1.7], [5.4, 3.25, 1.02, 0.4, 1.28], [5.95, 3.4, 0.6, 0.35, 0.82],
        [6.2, 3.5, 0.25, 0.2, 0.4],
      ], 2.5, 12),
    ],
    [
      "plastic",
      standing(
        [
          [-0.2, 4.3, 0.1, 0.4, 1.3], [0.6, 4.1, 0.1, 0.42, 1.62], [2, 3.7, 0.1, 0.5, 1.78], [3.4, 3.35, 0.1, 0.6, 1.8],
          [4.6, 3.34, 0.06, 0.58, 1.38], [5.4, 3.5, 0.04, 0.42, 0.8],
        ],
        3,
      ),
    ],
    // Kaca lampu sedikit lebih menonjol daripada bodi, jadi tepinya mengikuti lengkung bodi.
    [
      "glass",
      standing([
        [3.55, 3.1, 1.1, 0.1, 0.2], [3.85, 3.05, 1.47, 0.1, 0.8], [4.35, 3.06, 1.54, 0.1, 1.5], [4.8, 3.11, 1.42, 0.1, 1.64],
        [5.1, 3.16, 1.24, 0.1, 1.34], [5.25, 3.19, 1, 0.1, 0.7],
      ], 2.5, 12),
    ],
    ["ceramic", tube([[2.62, 4.93, -1.5], [1.9, 4.83, -1.04], [1.7, 4.78, -0.5], [1.665, 4.76, 0], [1.7, 4.78, 0.5], [1.9, 4.83, 1.04], [2.62, 4.93, 1.5]], 0.055, 64)],
    ["plastic", tube([[3.4, 5.9, 0], [3.7, 6.9, 0]], 0.42)],
  ];
}

function createHandlebar(): Item[] {
  const sides = bothSides((side): Item[] => [
    ["darkSteel", tube([[3.95, 7.12, 0.9 * side], [4.02, 7.22, 1.9 * side], [4.35, 7.18, 3.35 * side]], 0.11)],
    ["rubber", tube([[4.05, 7.22, 2.1 * side], [4.2, 7.2, 2.7 * side], [4.35, 7.18, 3.32 * side]], 0.175)],
    ["steel", turned([[0, -0.08], [0.17, -0.08], [0.17, 0.08], [0, 0.08]], 24).translate(4.36, 7.18, 3.4 * side)],
    ["plastic", ellipsoid(0.24, 0.24, 0.28).translate(3.98, 7.2, 1.72 * side)],
    ["steel", tube([[3.82, 7.16, 1.75 * side], [3.62, 7.08, 2.2 * side], [3.74, 7, 2.8 * side], [3.92, 6.98, 3.35 * side]], 0.065)],
    ["darkSteel", tube([[3.95, 7.35, 1.5 * side], [3.95, 7.9, 1.75 * side], [3.9, 8.25, 2.25 * side]], 0.055)],
    ["plastic", ellipsoid(0.16, 0.44, 0.68).rotateX(-0.12 * side).translate(3.92, 8.42, 2.5 * side)],
    ["glass", ellipsoid(0.05, 0.38, 0.6).rotateX(-0.12 * side).translate(4.05, 8.42, 2.5 * side)],
  ]);
  return [
    [
      "paint",
      lying([
        [2.7, 6.92, 0.01, 0.01, 0.03], [2.75, 6.92, 0.17, 0.15, 0.4], [2.95, 6.95, 0.38, 0.33, 0.82], [3.45, 7.04, 0.62, 0.5, 1.28], [4.05, 7.16, 0.54, 0.5, 1.38],
        [4.6, 7.24, 0.34, 0.4, 1.12], [4.85, 7.26, 0.1, 0.12, 0.6],
      ]),
    ],
    ["glass", ellipsoid(0.5, 0.1, 0.74).rotateZ(-0.36).translate(4.22, 7.6, 0)],
    ...sides.flat(),
  ];
}

function createFloor(): Item[] {
  const mats = [-1.2, -0.72, -0.24, 0.24, 0.72, 1.2].map(
    (z): Item => ["rubber", box(2.6, 0.08, 0.2, 0.03).translate(6, 0.33, z)],
  );
  return [
    [
      "plastic",
      lying(
        [[3.95, 0.1, 0.15, 0.4, 1.4], [4.4, 0.02, 0.28, 0.5, 1.68], [5.6, 0, 0.3, 0.55, 1.74], [7, 0, 0.3, 0.6, 1.7], [8, 0.05, 0.3, 0.5, 1.5]],
        6,
      ),
    ],
    ...mats,
  ];
}

function createRear(): Item[] {
  return [
    [
      "paint",
      lying(
        [
          [7, 2.4, 1.3, 1.7, 0.7], [7.1, 2.42, 1.56, 1.9, 1.02], [7.5, 2.5, 1.72, 2, 1.32], [8.5, 2.9, 1.5, 1.8, 1.5], [9.8, 3.4, 1.2, 1.45, 1.58],
          [11.2, 3.85, 0.95, 1.15, 1.5], [12.8, 4.3, 0.75, 0.85, 1.3], [14.2, 4.72, 0.55, 0.6, 1.06], [15.3, 5.02, 0.36, 0.42, 0.84],
          [15.75, 5.14, 0.2, 0.24, 0.66],
        ],
        2.9,
      ),
    ],
    [
      "plastic",
      lying([[6.92, 0.7, 0.8, 0.7, 0.75], [7.02, 0.7, 0.95, 0.8, 1.08], [7.6, 0.85, 1.1, 0.9, 1.44], [8.7, 1.4, 0.9, 0.8, 1.42], [9.7, 2, 0.5, 0.5, 1.2]], 4),
    ],
    [
      "plastic",
      lying(
        [[8.1, 2.1, 0.06, 0.06, 1.2], [8.8, 2.36, 0.2, 0.18, 1.56], [10.4, 2.98, 0.24, 0.2, 1.62], [12.2, 3.72, 0.17, 0.15, 1.43], [13.8, 4.38, 0.07, 0.07, 1.06]],
        4,
      ),
    ],
    [
      "seat",
      lying(
        [
          [6.85, 4.42, 0.12, 0.2, 0.5], [7.2, 4.5, 0.3, 0.3, 0.86], [8.4, 4.55, 0.38, 0.32, 1.18], [9.8, 4.68, 0.42, 0.3, 1.4],
          [10.5, 4.85, 0.5, 0.3, 1.42], [11.6, 5.05, 0.48, 0.3, 1.32], [12.9, 5.26, 0.42, 0.26, 1.12], [13.9, 5.42, 0.26, 0.2, 0.78],
          [14.25, 5.45, 0.08, 0.1, 0.45],
        ],
        3.2,
      ),
    ],
    [
      "castMetal",
      tube(
        [[11.7, 4.5, 1.1], [12.1, 5.02, 1.4], [13, 5.5, 1.38], [14.3, 5.86, 1.02], [15, 5.98, 0], [14.3, 5.86, -1.02], [13, 5.5, -1.38], [12.1, 5.02, -1.4], [11.7, 4.5, -1.1]],
        0.13,
        64,
      ),
    ],
    ["glass", ellipsoid(0.2, 0.2, 0.62).translate(15.74, 5.13, 0)],
    [
      "plastic",
      plate(roundedShape([[13.8, 4.5], [15.3, 4.75], [16.25, 2.5], [16.1, 2.42], [15.1, 3.9], [13.6, 4]], 0.12), -0.42, 0.42, 0.04),
    ],
    ["steel", box(1.1, 0.05, 1.9, 0.02).rotateZ(-1.18).translate(16, 3.35, 0)],
  ];
}

/** Peredam kejut di sisi kiri. */
function createShockAbsorber(): Item[] {
  const place = (shape: BufferGeometry) =>
    shape.rotateX(-Math.PI / 2).rotateZ(0.16).translate(12.3, 1.9, 1.22);
  return [
    ["chrome", place(turned([[0, -1.3], [0.09, -1.3], [0.09, 1.5], [0, 1.5]], 20))],
    ["castMetal", place(turned([[0, -1.55], [0.19, -1.55], [0.19, -0.75], [0, -0.75]], 24))],
    ["steel", place(coil(0.3, 2.1, 7.5, 0.055).translate(0, 0, 0.25))],
  ];
}

/** Rumah mesin, tutup CVT, dan knalpot. */
function createDrivetrain(): Item[] {
  const cover = (inset: number) =>
    new Shape()
      .absarc(CRANK_X, 0.25, 0.98 - inset, Math.PI / 2 - 0.03, Math.PI * 1.5 + 0.03, false)
      .absarc(DRIVEN_X, 0.3, 0.92 - inset, -Math.PI / 2 + 0.03, Math.PI / 2 - 0.03, false)
      .closePath();
  const gearCase = new Shape()
    .absarc(DRIVEN_X, 0.3, 0.85, Math.PI / 2, Math.PI * 1.5, false)
    .absarc(WHEELBASE, REAR_AXLE_Y, 0.52, -Math.PI / 2, Math.PI / 2, false)
    .closePath();
  const coverBolts = [[8.25, 1.02], [9.9, 1.2], [11.55, 0.98], [11.55, -0.38], [9.9, -0.7], [8.25, -0.52]].map(
    ([x, y]): Item => ["darkSteel", hexagon(0.09, 1.6, 1.72).translate(x, y, 0)],
  );
  return [
    ["castMetal", plate(cover(0), 0.5, 1.62, 0.1, 32)],
    ["plastic", plate(cover(0.2), 1.6, 1.92, 0.08, 32)],
    ...coverBolts,
    ["castMetal", plate(gearCase, 0.42, 1.05, 0.08, 24)],
    ["castMetal", lying([[7.6, 0.2, 0.55, 0.5, 0.6], [8, 0.2, 0.85, 0.8, 0.95], [9.2, 0.2, 0.9, 0.85, 1], [9.8, 0.25, 0.6, 0.6, 0.7]], 3.5)],
    ["plastic", lying([[9.35, 1.7, 0.25, 0.25, 0.3], [9.7, 1.75, 0.5, 0.45, 0.46], [11.6, 1.75, 0.52, 0.5, 0.46], [12.1, 1.7, 0.25, 0.3, 0.3]], 4).translate(0, 0, 1.12)],
    // Knalpot di sisi kanan.
    ["darkSteel", tube([[7, -0.3, -0.2], [7.3, -1, -0.7], [8.6, -1.05, -1.25], [9.8, -0.75, -1.5]], 0.17, 40)],
    ["darkSteel", lying([[9.5, -0.72, 0.18, 0.18, 0.18], [10, -0.6, 0.48, 0.48, 0.42], [13.2, 0.35, 0.56, 0.56, 0.46], [13.9, 0.55, 0.42, 0.42, 0.34]], 2.4).translate(0, 0, -1.6)],
    ["steel", plate(roundedShape([[10.4, -0.4], [12.9, 0.35], [12.9, 0.72], [10.4, -0.05]], 0.1), -2.12, -2.04, 0.02)],
    // Standar samping yang terlipat.
    ["darkSteel", tube([[7.2, -0.6, 1.1], [7.6, -0.85, 1.35], [9.6, -1.15, 1.45], [9.9, -1.15, 1.6]], 0.1)],
  ];
}

function createFrame(): Item[] {
  return [
    ["darkSteel", tube([[3.42, 5.7, 0], [2.95, 4.6, 0]], 0.3)],
    ...bothSides((side): Item => [
      "darkSteel",
      tube(
        [[3.2, 5, 0.12 * side], [3.75, 2.5, 0.35 * side], [4.4, 0, 0.6 * side], [7, -0.12, 0.7 * side], [7.9, 1.6, 0.8 * side], [9.4, 3.6, 0.85 * side], [14.6, 4.7, 0.6 * side]],
        0.15,
        64,
      ),
    ]),
  ];
}

export const WHEEL = createWheel();

/** Semua bagian motor yang tidak ikut berputar, di luar keempat sistem yang bisa dipelajari. */
export const BODYWORK = mergeByFinish([
  ...createFork(),
  createFender(),
  ...createFront(),
  ...createHandlebar(),
  ...createFloor(),
  ...createRear(),
  ...createDrivetrain(),
  ...createShockAbsorber(),
  ...createFrame(),
]);
