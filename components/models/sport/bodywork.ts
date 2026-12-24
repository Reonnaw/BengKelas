import { type BufferGeometry, Shape } from "three";
import {
  bothSides,
  box,
  createFender,
  createFork,
  createGrips,
  createShockAbsorber,
  createWheel,
  ellipsoid,
  type Item,
  lying,
  mergeByFinish,
  moved,
} from "@/components/models/motorcycle/shapes";
import { hexagon, plate, roundedShape, tube, turned } from "@/components/viewer/geometry";

// BELUM DIVERIFIKASI: bentuk umum motor sport tanpa fairing, bukan salinan satu merek.
// Rantai, pedal gigi, dan tuas kopling ada di sisi kiri. Rumah koplingnya di sisi kanan mesin.

export const WHEELBASE = 13;
export const REAR_AXLE_Y = 0.06;
export const FRONT_WHEEL_SCALE = [1.16, 1.16, 1.12] as const;
export const REAR_WHEEL_SCALE = [1.185, 1.185, 1.5] as const;

type Point = { x: number; y: number };
export const CRANK: Point = { x: 6.5, y: 0.2 };
/** Poros masuk transmisi, tempat kopling. */
export const MAIN_SHAFT: Point = { x: 7.62, y: 0.62 };
/** Poros keluar transmisi, tempat gir depan. */
export const OUTPUT_SHAFT: Point = { x: 8.5, y: 0.42 };
export const CHAIN_Z = 1.12;
/** Kemiringan silinder ke depan, dalam radian. */
export const CYLINDER_TILT = 0.34;

/** Pelek palang enam yang ramping. */
function createSpokes(): Item[] {
  const spoke = roundedShape([[0.3, -0.2], [1.66, -0.12], [1.66, 0.12], [0.3, 0.2]], 0.03);
  spoke.holes.push(roundedShape([[0.62, -0.055], [0.62, 0.055], [1.44, 0.03], [1.44, -0.03]], 0.02));
  return Array.from({ length: 6 }, (_, i) => ["castMetal", plate(spoke, -0.1, 0.1, 0.03).rotateZ((i / 6) * Math.PI * 2)]);
}

export const WHEEL = createWheel(createSpokes());

function createFront(): Item[] {
  return [
    // Lampu depan dan topengnya.
    [
      "paint",
      lying([
        [1.5, 5.55, 0.02, 0.02, 0.05], [1.62, 5.6, 0.3, 0.36, 0.5], [2, 5.8, 0.62, 0.6, 0.84], [2.7, 6.1, 0.72, 0.7, 0.98],
        [3.3, 6.35, 0.46, 0.6, 0.86], [3.6, 6.45, 0.14, 0.3, 0.6],
      ], 2.8),
    ],
    ["glass", lying([[1.34, 5.42, 0.02, 0.02, 0.05], [1.42, 5.44, 0.22, 0.3, 0.5], [1.7, 5.56, 0.34, 0.46, 0.82], [2.1, 5.68, 0.34, 0.56, 1]], 2.8)],
    ["ceramic", tube([[2.05, 6.02, -0.94], [1.58, 5.82, -0.6], [1.46, 5.76, 0], [1.58, 5.82, 0.6], [2.05, 6.02, 0.94]], 0.045, 40)],
    ["glass", lying([[2.3, 6.66, 0.02, 0.02, 0.3], [2.7, 6.98, 0.05, 0.05, 0.5], [3.1, 7.4, 0.04, 0.04, 0.42]], 3)],
    ["plastic", box(0.3, 0.62, 1.3, 0.1).rotateZ(-0.7).translate(3.35, 7.05, 0)],
    ...bothSides((side): Item[] => [
      ["darkSteel", tube([[2.9, 5.9, 0.8 * side], [2.85, 5.85, 1.3 * side]], 0.05, 8)],
      ["glass", ellipsoid(0.3, 0.17, 0.2).translate(2.82, 5.85, 1.5 * side)],
      // Segitiga penjepit garpu.
      ["darkSteel", box(0.62, 0.2, 0.5, 0.08).rotateZ(-0.44).translate(3.02, 6.2, 0.8 * side)],
      ["darkSteel", box(0.62, 0.2, 0.5, 0.08).rotateZ(-0.44).translate(2.44, 5, 0.8 * side)],
    ]).flat(),
    ["darkSteel", box(0.62, 0.2, 1.7, 0.08).rotateZ(-0.44).translate(3.1, 6.24, 0)],
    ["darkSteel", box(0.62, 0.2, 1.7, 0.08).rotateZ(-0.44).translate(2.5, 5.02, 0)],
  ];
}

/** Setang lebar. Tuas kiri menarik kopling, tuas kanan mengerem roda depan. */
function createHandlebar(): Item[] {
  return [
    ["darkSteel", tube([[3.55, 7.02, -1], [3.45, 6.86, 0], [3.55, 7.02, 1]], 0.11, 20)],
    ...moved(createGrips([1, -1]), (shape) => shape.translate(3.55, 7.02, 0)),
  ];
}

function createTank(): Item[] {
  return [
    [
      "paint",
      lying([
        [3.7, 5.85, 0.1, 0.2, 0.36], [3.95, 5.85, 0.5, 0.42, 0.86], [4.6, 5.85, 0.88, 0.6, 1.3], [5.5, 5.75, 0.98, 0.7, 1.4],
        [6.4, 5.55, 0.86, 0.72, 1.16], [7.2, 5.3, 0.56, 0.62, 0.82], [7.7, 5.1, 0.2, 0.4, 0.56],
      ], 2.5),
    ],
    ["chrome", turned([[0, 0], [0.34, 0], [0.34, 0.06], [0.26, 0.1], [0, 0.1]], 40).rotateX(-Math.PI / 2).rotateZ(0.04).translate(5.35, 6.7, 0)],
    // Sayap tangki yang mengarahkan angin ke silinder.
    ...bothSides((side): Item[] => {
      const lean = (shape: BufferGeometry) => shape.rotateX(0.2 * side).translate(0, 0, 1.34 * side);
      return [
        [
          "paint",
          lean(
            lying([
              [2.82, 4.72, 0.04, 0.06, 0.03], [3.02, 4.7, 0.44, 0.6, 0.14], [3.5, 4.76, 0.82, 1.1, 0.24], [4.2, 4.95, 0.7, 0.98, 0.28],
              [5.1, 5.14, 0.5, 0.6, 0.24], [6, 5.28, 0.26, 0.28, 0.14], [6.5, 5.34, 0.05, 0.06, 0.04],
            ], 2.3).translate(0, -4.9, 0),
          ).translate(0, 4.9, 0),
        ],
        [
          "plastic",
          lean(
            lying([[3.24, 4.32, 0.03, 0.03, 0.03], [3.5, 4.4, 0.3, 0.4, 0.3], [4.1, 4.62, 0.26, 0.42, 0.36], [4.9, 4.94, 0.05, 0.08, 0.1]], 2.6).translate(0, -4.9, 0),
          ).translate(0, 4.9, 0),
        ],
      ];
    }).flat(),
  ];
}

function createRear(): Item[] {
  return [
    [
      "seat",
      lying([
        [7.35, 5.05, 0.12, 0.2, 0.42], [7.7, 5.02, 0.28, 0.3, 0.74], [8.7, 4.98, 0.3, 0.32, 1.14], [9.8, 5.1, 0.34, 0.34, 1.2],
        [10.3, 5.4, 0.42, 0.36, 1.1], [10.7, 5.72, 0.42, 0.34, 1.02], [12.2, 6.02, 0.36, 0.3, 0.9], [13.2, 6.24, 0.2, 0.2, 0.62], [13.45, 6.28, 0.06, 0.08, 0.36],
      ], 3.2),
    ],
    [
      "paint",
      lying([
        [8.9, 4.3, 0.08, 0.1, 0.8], [9.4, 4.45, 0.34, 0.34, 1.1], [10.6, 4.95, 0.52, 0.5, 1.16], [12, 5.42, 0.46, 0.44, 1],
        [13.4, 5.88, 0.32, 0.3, 0.72], [14.3, 6.16, 0.12, 0.12, 0.42],
      ], 2.8),
    ],
    [
      "plastic",
      lying([[7.3, 4.3, 0.3, 0.4, 0.62], [7.8, 4.2, 0.5, 0.7, 0.96], [8.9, 4.1, 0.5, 0.74, 1.04], [9.8, 4.3, 0.3, 0.4, 0.9]], 3.4),
    ],
    ["glass", lying([[13.5, 5.72, 0.03, 0.04, 0.5], [13.9, 5.86, 0.14, 0.14, 0.52], [14.36, 6.02, 0.12, 0.14, 0.42], [14.46, 6.06, 0.02, 0.02, 0.2]], 3)],
    ...bothSides((side): Item => [
      "darkSteel",
      tube([[10.5, 5.35, 1.12 * side], [11.4, 5.95, 1.24 * side], [12.8, 6.4, 1.06 * side], [13.6, 6.5, 0.6 * side]], 0.09, 32),
    ]),
    ["darkSteel", tube([[13.6, 6.5, 0.6], [13.75, 6.52, 0], [13.6, 6.5, -0.6]], 0.09, 12)],
    // Spatbor belakang dan dudukan pelat nomor.
    ["plastic", plate(roundedShape([[12.3, 5.2], [13.6, 5.66], [15.3, 3.7], [15.2, 3.46], [14, 4.4], [12.4, 4.7]], 0.12), -0.3, 0.3, 0.04)],
    ["steel", box(1, 0.05, 1.8, 0.02).rotateZ(-0.95).translate(15, 4.28, 0)],
    ...bothSides((side): Item => ["glass", ellipsoid(0.26, 0.13, 0.2).translate(14.5, 4.86, 0.62 * side)]),
    ["plastic", createFender(3.08, 0.62, 0.55, 2.2).translate(WHEELBASE, REAR_AXLE_Y, 0)],
  ];
}

function createFrame(): Item[] {
  return [
    ["darkSteel", tube([[2.45, 4.8, 0], [3.1, 6.2, 0]], 0.3)],
    ["darkSteel", tube([[2.7, 4.9, 0], [3.9, 2.6, 0], [4.5, 0.6, 0], [5.1, -0.7, 0]], 0.18, 40)],
    ...bothSides((side): Item[] => [
      ["darkSteel", tube([[2.8, 5.5, 0.25 * side], [4.6, 5, 0.8 * side], [6.9, 4.4, 0.95 * side], [8.3, 3.2, 0.98 * side], [9, 1.2, 0.94 * side], [8.9, -0.3, 0.9 * side]], 0.2, 56)],
      ["darkSteel", tube([[7.6, 4.1, 0.9 * side], [9.6, 4.35, 0.86 * side], [12.6, 5.35, 0.6 * side]], 0.12, 32)],
      ["darkSteel", tube([[8.75, 2.4, 0.95 * side], [10, 3.7, 0.86 * side], [11, 4.75, 0.76 * side]], 0.1, 24)],
      // Lengan ayun kotak.
      [
        "castMetal",
        plate(roundedShape([[8.8, 0.95], [10.4, 0.78], [13.35, 0.3], [13.4, -0.18], [10.4, 0.16], [8.8, 0.2]], 0.16), -0.13, 0.13, 0.04)
          .rotateY(-0.05 * side)
          .translate(0, 0, (side > 0 ? 0.96 : 0.92) * side),
      ],
      ["steel", hexagon(0.18, -0.09, 0.09).translate(WHEELBASE, REAR_AXLE_Y, 1.76 * side)],
    ]).flat(),
    ...moved(createShockAbsorber(), (shape) => shape.scale(1.25, 0.86, 1.25).rotateZ(0.3).translate(9.5, 2.5, 0)),
  ];
}

/** Rumah mesin. Silinder dan kepalanya berdiri di depan, digambar oleh model mesin. */
function createEngineCase(): Item[] {
  const cover = (from: Point, to: Point, radius: number, endRadius: number) =>
    new Shape()
      .absarc(from.x, from.y, radius, Math.PI / 2, Math.PI * 1.5, false)
      .absarc(to.x, to.y, endRadius, -Math.PI / 2, Math.PI / 2, false)
      .closePath();
  const bolts = (points: [number, number][], from: number, to: number) =>
    points.map(([x, y]): Item => ["darkSteel", hexagon(0.085, from, to).translate(x, y, 0)]);
  return [
    [
      "castMetal",
      lying([[5.4, 0.1, 0.5, 0.6, 0.6], [5.7, 0.1, 0.84, 0.95, 0.94], [6.9, 0.2, 1.06, 1.06, 1.06], [8.3, 0.5, 1.06, 1.2, 1.02], [9, 0.6, 0.76, 1, 0.8]], 3.8),
    ],
    ["castMetal", plate(cover(CRANK, { x: 7.35, y: 0.3 }, 0.96, 0.72), 0.86, 1.36, 0.09, 28)],
    ["castMetal", turned([[0, 1.36], [0.64, 1.36], [0.64, 1.48], [0.58, 1.56], [0, 1.56]], 48).translate(CRANK.x, CRANK.y, 0)],
    ["plastic", plate(cover({ x: 8.12, y: 0.42 }, OUTPUT_SHAFT, 0.58, 0.66), 1.3, 1.52, 0.06, 28)],
    ...bolts([[5.75, 0.86], [5.78, -0.46], [7.3, 0.92], [7.25, -0.32]], 1.34, 1.44),
    // Tutup kepala silinder.
    ["castMetal", box(1.36, 0.74, 1.62, 0.2).rotateZ(CYLINDER_TILT).translate(5.54, 2.92, 0)],
    // Tutup kopling di kanan, dengan tuas pembebas yang ditarik kabel dari setang.
    ["castMetal", plate(cover({ x: 6.6, y: 0.24 }, MAIN_SHAFT, 0.92, 1.14), -1.66, -0.9, 0.12, 32)],
    ["castMetal", turned([[0, -1.8], [0.74, -1.8], [0.84, -1.7], [0.84, -1.64], [0, -1.64]], 48).translate(MAIN_SHAFT.x, MAIN_SHAFT.y, 0)],
    ...bolts([[5.95, 0.9], [5.95, -0.42], [7, 1.3], [8.5, 1.18], [8.62, 0.14], [7.4, -0.56]], -1.76, -1.66),
    ["steel", tube([[7.3, 1.62, -1.3], [7.2, 1.7, -1.3], [6.7, 1.86, -1.3]], 0.07, 12)],
    ["rubber", tube([[6.7, 1.86, -1.3], [5.6, 2.6, -1.1], [4.6, 4.4, -0.7], [3.8, 6.2, 0.5], [3.5, 7.02, 1.5]], 0.045, 48)],
    // Pelindung bawah mesin.
    ["plastic", lying([[4.7, -0.62, 0.1, 0.2, 0.5], [5.2, -0.86, 0.3, 0.3, 0.88], [7, -1.05, 0.24, 0.26, 0.96], [8.6, -0.98, 0.1, 0.1, 0.8]], 4)],
    // Karburator dan saringan udara.
    ["darkSteel", tube([[6.5, 2.6, 0], [6.85, 2.74, 0], [7.15, 2.82, 0]], 0.22, 12)],
    ["steel", box(0.6, 0.76, 0.66, 0.12).rotateZ(0.2).translate(7.36, 2.88, 0)],
    ["plastic", lying([[7.55, 2.94, 0.26, 0.26, 0.28], [7.82, 3, 0.5, 0.5, 0.62], [8.6, 3.1, 0.52, 0.5, 0.66]], 3.4)],
  ];
}

function createExhaust(): Item[] {
  return [
    ["darkSteel", tube([[5, 2.08, 0], [4.35, 1.82, -0.1], [4.2, 0.8, -0.4], [4.7, -0.5, -0.8], [6.4, -0.96, -1.3], [8.6, -0.72, -1.5], [10, 0.1, -1.62]], 0.17, 64)],
    ["darkSteel", lying([[9.8, 0, 0.18, 0.18, 0.18], [10.4, 0.34, 0.46, 0.46, 0.42], [13.4, 1.66, 0.52, 0.52, 0.46], [14.1, 1.94, 0.4, 0.4, 0.36]], 2.4).translate(0, 0, -1.78)],
    ["steel", plate(roundedShape([[10.7, 0.5], [13, 1.52], [13, 1.86], [10.7, 0.84]], 0.1), -2.3, -2.22, 0.02)],
    ["chrome", turned([[0.12, -0.2], [0.2, -0.2], [0.2, 0.2], [0.12, 0.2]], 24).rotateY(Math.PI / 2).rotateZ(0.4).translate(14.2, 1.98, -1.78)],
  ];
}

/** Pedal gigi di kiri, pedal rem di kanan, dan injakan kaki. */
function createFootControls(): Item[] {
  return [
    ["steel", tube([[8.3, -0.25, 1.52], [7.6, -0.3, 1.62], [6.95, -0.12, 1.7]], 0.075, 24)],
    ["rubber", tube([[6.95, -0.12, 1.66], [6.95, -0.12, 2.3]], 0.12, 8)],
    ["steel", tube([[8.5, -0.3, -1.6], [7.7, -0.42, -1.72], [6.95, -0.24, -1.84]], 0.075, 24)],
    ["rubber", box(0.3, 0.14, 0.5, 0.05).translate(6.9, -0.18, -2)],
    ...bothSides((side): Item[] => [
      ["castMetal", plate(roundedShape([[8.5, 0.5], [9.1, 0.4], [9, -0.4], [8.6, -0.44]], 0.12), -0.07, 0.07, 0.03).translate(0, 0, 1.38 * side)],
      ["rubber", tube([[8.75, -0.2, 1.42 * side], [8.75, -0.2, 2.5 * side]], 0.13, 8)],
      ["darkSteel", tube([[10.1, 3.86, 0.86 * side], [10.5, 2.5, 1.2 * side], [10.3, 1.7, 1.36 * side]], 0.09, 20)],
      ["rubber", tube([[10.3, 1.7, 1.36 * side], [10.3, 1.7, 2.3 * side]], 0.12, 8)],
    ]).flat(),
    // Standar samping yang terlipat.
    ["darkSteel", tube([[8.2, -0.75, 1.1], [9.4, -0.98, 1.4], [10.9, -1.1, 1.5]], 0.1, 24)],
  ];
}

/** Penutup rantai bagian atas. Bawahnya terbuka, jadi rantainya terlihat. */
function createChainGuard(): Item {
  const shape = roundedShape([[9.1, 1.22], [12.7, 1.3], [13.7, 0.96], [13.62, 0.82], [12.7, 1.12], [9.1, 1.04]], 0.07);
  return ["plastic", plate(shape, CHAIN_Z - 0.2, CHAIN_Z + 0.22, 0.03)];
}

/** Semua bagian motor sport yang tidak ikut berputar, di luar sistem yang bisa dipelajari. */
export const BODYWORK = mergeByFinish([
  ...createFork({ rake: (25 / 180) * Math.PI, lower: 3.1, upper: 7, spread: 0.94 }),
  ["paint", createFender(2.94, 0.62, 0.35, 2.35)],
  ...createFront(),
  ...createHandlebar(),
  ...createTank(),
  ...createRear(),
  ...createFrame(),
  ...createEngineCase(),
  ...createExhaust(),
  ...createFootControls(),
  createChainGuard(),
]);
