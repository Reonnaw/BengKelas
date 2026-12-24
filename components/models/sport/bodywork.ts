import type { BufferGeometry } from "three";
import {
  createAngularMuffler,
  createControls,
  createIgnition,
  createNumberPlate,
  createPeg,
  createShockAbsorber,
  createSignal,
  createUpsideDownFork,
  createWheel,
} from "@/components/models/motorcycle/fittings";
import { block, centredPanel, paired, panel } from "@/components/models/motorcycle/panel";
import {
  bolts,
  box,
  cover,
  ellipsoid,
  type Item,
  mergeByFinish,
  moved,
  type Point,
  type Triple,
} from "@/components/models/motorcycle/shapes";
import { around, hexagon, plate, roundedShape, tube, turned } from "@/components/viewer/geometry";

// BELUM DIVERIFIKASI: bentuk umum motor sport tanpa fairing. Ukurannya mengikuti foto motor sport 150 cc,
// bukan salinan satu merek. Rantai, pedal gigi, dan tuas kopling ada di sisi kiri. Rumah koplingnya di sisi kanan mesin.

export const WHEELBASE = 13;
export const REAR_AXLE_Y = 0.06;
export const FRONT_WHEEL_SCALE = [1.16, 1.16, 1.12] as const;
export const REAR_WHEEL_SCALE = [1.185, 1.185, 1.5] as const;

export const CRANK: Point = { x: 6.5, y: 0.2 };
/** Poros masuk transmisi, tempat kopling. */
export const MAIN_SHAFT: Point = { x: 7.62, y: 0.62 };
/** Poros keluar transmisi, tempat gir depan. */
export const OUTPUT_SHAFT: Point = { x: 8.5, y: 0.42 };
export const CHAIN_Z = 1.12;
/** Kemiringan silinder ke depan, dalam radian. */
export const CYLINDER_TILT = 0.34;

/** Pelek palang lima. Tiap palang bercabang dua sejak dari tromolnya, jadi di pelek terlihat sepuluh bilah tipis. */
function createSpokes(): Item[] {
  const slice = (x: number, y: number, width: number, depth: number): Triple[] => [[x, y + width, depth], [x, y + width, -depth], [x, y - width, -depth], [x, y - width, depth]];
  return around(5, 0.3).flatMap((turn) =>
    ([1, -1] as const).map((side): Item => [
      "graphite",
      block([slice(0.22, 0.06 * side, 0.15, 0.2), slice(0.8, 0.2 * side, 0.075, 0.14), slice(1.68, 0.5 * side, 0.055, 0.11)]).rotateZ(turn),
    ]),
  );
}

export const WHEEL = createWheel(createSpokes(), "graphite");

/** Kemiringan garpu dari garis tegak, dalam radian. */
const RAKE = (24.5 / 180) * Math.PI;

/** Spatbor depan: bagian yang dicat, sampai garis garpu. */
const FENDER = centredPanel(
  [
    [[-1.44, 2.76, 0], [-1.42, 2.75, 0.12], [-1.36, 2.69, 0.24]],
    [[-0.9, 2.98, 0], [-0.86, 2.92, 0.36], [-0.78, 2.68, 0.58]],
    [[-0.2, 3.1, 0], [-0.16, 3.01, 0.46], [-0.1, 2.62, 0.74]],
    [[0.5, 3.1, 0], [0.52, 3, 0.5], [0.5, 2.5, 0.82]],
    [[1.12, 2.98, 0], [1.12, 2.88, 0.5], [1.02, 2.36, 0.82]],
  ],
  { soft: 0.08 },
);

/** Bagian belakang spatbor depan yang gelap. */
const FENDER_REAR = centredPanel(
  [
    [[1.1, 2.94, 0], [1.1, 2.86, 0.49], [1, 2.38, 0.8]],
    [[1.72, 2.66, 0], [1.7, 2.58, 0.46], [1.46, 2.2, 0.74]],
    [[2.32, 2.1, 0], [2.28, 2.04, 0.42], [2, 1.8, 0.66]],
    [[2.78, 1.3, 0], [2.74, 1.28, 0.38], [2.46, 1.14, 0.58]],
    [[3, 0.5, 0], [2.96, 0.5, 0.32], [2.72, 0.46, 0.5]],
  ],
  { soft: 0.1 },
);

/** Sirip samping spatbor yang turun menutup pangkal garpu. */
const FENDER_LEG = panel(
  [
    [[-0.22, 2.62, 0.74], [-0.28, 1.9, 0.92], [-0.34, 1.02, 1.04]],
    [[0.2, 2.6, 0.86], [0.04, 1.86, 1.06], [-0.12, 0.94, 1.14]],
    [[0.6, 2.46, 0.86], [0.34, 1.8, 1.04], [0.04, 1.02, 1.12]],
  ],
  { soft: 0.1, creases: [1] },
);

/** Lampu depan bersudut, ditulis dari bawah ke atas. */
const HEADLAMP = centredPanel(
  [
    [[0.66, 4.46, 0], [0.68, 4.48, 0.26], [0.82, 4.56, 0.46]],
    [[0.46, 4.86, 0], [0.5, 4.88, 0.38], [0.76, 4.96, 0.68]],
    [[0.6, 5.4, 0], [0.66, 5.44, 0.52], [1, 5.56, 0.9]],
    [[0.94, 5.86, 0], [1.02, 5.92, 0.52], [1.42, 6.12, 0.92]],
    [[1.3, 6.16, 0], [1.38, 6.2, 0.38], [1.68, 6.32, 0.68]],
  ],
  { soft: 0.2 },
);

/** Rumah lampu di samping kaca, sampai ke tabung garpu. */
const HEAD_SIDE = panel(
  [
    [[1.7, 6.36, 0.68], [1.44, 6.14, 0.93], [1.02, 5.57, 0.92], [0.78, 4.96, 0.7], [0.84, 4.54, 0.48]],
    [[1.92, 6.54, 0.74], [1.76, 6.12, 1.1], [1.44, 5.5, 1.13], [1.16, 4.96, 0.88], [1.12, 4.5, 0.56]],
    [[2.26, 6.6, 0.74], [2.22, 6.18, 1.08], [1.98, 5.66, 1.1], [1.62, 5.1, 0.88], [1.42, 4.66, 0.56]],
    [[2.54, 6.52, 0.7], [2.58, 6.22, 0.94], [2.32, 5.72, 0.94], [1.88, 5.16, 0.76], [1.62, 4.8, 0.5]],
  ],
  { soft: 0.06, creases: [1] },
);

/** Penutup meter yang bersudut di atas lampu. */
const SCREEN = centredPanel(
  [
    [[1.24, 6.16, 0], [1.28, 6.2, 0.26], [1.5, 6.36, 0.6], [1.74, 6.4, 0.74]],
    [[1.42, 6.64, 0], [1.44, 6.67, 0.36], [1.62, 6.88, 0.7], [1.94, 6.72, 0.86]],
    [[1.78, 7.14, 0], [1.78, 7.17, 0.34], [1.88, 7.32, 0.64], [2.16, 7.02, 0.82]],
    [[2.06, 7.34, 0], [2.06, 7.36, 0.32], [2.12, 7.42, 0.54], [2.32, 7.1, 0.72]],
  ],
  { soft: 0.02 },
);

const METER = centredPanel(
  [
    [[2.1, 7.38, 0], [2.14, 7.36, 0.4], [2.28, 7.06, 0.66]],
    [[2.52, 6.94, 0], [2.52, 6.93, 0.48], [2.52, 6.78, 0.68]],
    [[2.72, 6.5, 0], [2.72, 6.5, 0.4], [2.68, 6.46, 0.58]],
  ],
  { soft: 0.08 },
);

/** Tangki. Sisi belakangnya melekuk ke dalam untuk lutut pengendara. */
const TANK = centredPanel(
  [
    [[3.96, 6.1, 0], [3.94, 6.08, 0.42], [3.76, 5.8, 0.86], [3.6, 5.5, 1], [3.44, 5.22, 1.06]],
    [[4.4, 6.42, 0], [4.42, 6.4, 0.66], [4.36, 6.06, 1.22], [4.22, 5.7, 1.42], [4.1, 5.28, 1.5]],
    [[5.3, 6.72, 0], [5.3, 6.68, 0.8], [5.3, 6.26, 1.48], [5.26, 5.84, 1.6], [5.2, 5.4, 1.68]],
    [[6.2, 6.88, 0], [6.2, 6.84, 0.8], [6.2, 6.42, 1.46], [6.2, 5.94, 1.32], [6.2, 5.3, 1.62]],
    [[6.9, 6.9, 0], [6.92, 6.83, 0.74], [6.98, 6.36, 1.28], [7, 5.86, 1.04], [7, 5.06, 1.4]],
    [[7.6, 6.62, 0], [7.62, 6.54, 0.64], [7.72, 6.06, 1.06], [7.74, 5.56, 0.88], [7.7, 4.74, 1.24]],
    [[8.2, 6.12, 0], [8.22, 6.05, 0.52], [8.28, 5.6, 0.86], [8.28, 5.16, 0.82], [8.2, 4.2, 1.2]],
    [[8.66, 5.54, 0], [8.64, 5.5, 0.4], [8.56, 5.08, 0.7], [8.5, 4.66, 0.8], [8.46, 3.9, 1.16]],
  ],
  { soft: 0.14 },
);

/** Sayap tangki bagian depan yang dicat. */
const SHROUD = panel(
  [
    [[1.98, 4.1, 1.16], [2, 4.03, 1.2], [2.12, 3.86, 1.16]],
    [[2.6, 4.54, 1.5], [2.68, 4.06, 1.76], [2.68, 2.96, 1.5]],
    [[3.06, 4.92, 1.62], [3.18, 4.3, 2], [3.32, 2.2, 1.6]],
    [[3.6, 5.12, 1.68], [3.56, 3.9, 2.04], [3.66, 2.04, 1.62]],
    [[4.14, 5.18, 1.68], [3.96, 3.44, 1.96], [4.24, 2.32, 1.62]],
  ],
  { soft: 0.04, creases: [2] },
);

/** Panel dalam sayap tangki. Tepi atasnya masuk ke balik tangki. */
const SHROUD_INNER = panel(
  [
    [[3.3, 4.8, 1.5], [3.36, 4.56, 1.9], [3.38, 4.44, 1.92], [3.52, 4.16, 1.92]],
    [[3.96, 5.42, 1.3], [3.96, 5, 1.74], [4.02, 4.3, 1.98], [4.06, 3.34, 1.88]],
    [[5, 5.62, 1.42], [5, 5.1, 1.72], [5, 4.36, 1.98], [5, 3.3, 1.78]],
    [[6.2, 5.5, 1.4], [6.2, 5.06, 1.62], [6.2, 4.4, 1.82], [6.2, 3.5, 1.62]],
    [[7.4, 5.1, 1.1], [7.4, 4.82, 1.3], [7.4, 4.38, 1.48], [7.2, 3.7, 1.38]],
    [[8.12, 4.4, 1.08], [8.12, 4.24, 1.18], [8.1, 4.1, 1.22], [8, 3.92, 1.18]],
  ],
  { soft: 0.05 },
);

/** Bibir bawah sayap tangki. */
const SHROUD_LIP = panel(
  [
    [[3.94, 3.44, 1.94], [3.92, 3.1, 1.98], [4.22, 2.36, 1.62]],
    [[5, 3.34, 1.84], [5, 3.16, 1.88], [5, 2.74, 1.58]],
    [[6, 3.46, 1.68], [6, 3.32, 1.7], [6, 3.04, 1.46]],
    [[6.84, 3.66, 1.46], [6.84, 3.58, 1.47], [6.78, 3.46, 1.38]],
  ],
  { soft: 0.05 },
);

/** Panel samping yang dicat. Alirannya menyambung dari tangki sampai ke buntut. */
const SIDE_COVER = panel(
  [
    [[7.34, 3.66, 1.32], [7.36, 3.54, 1.35], [7.44, 3.42, 1.31]],
    [[8.3, 4.12, 1.18], [8.24, 3.62, 1.4], [8.1, 3.08, 1.34]],
    [[9.4, 4.44, 1.26], [9.4, 3.92, 1.48], [9.36, 3.22, 1.36]],
    [[10.6, 4.68, 1.32], [10.66, 4.24, 1.46], [10.7, 3.7, 1.32]],
    [[11.2, 4.88, 1.3], [11.3, 4.5, 1.42], [11.4, 4.04, 1.28]],
  ],
  { soft: 0.06 },
);

/** Panel gelap di bawahnya, sampai ke dudukan injakan pembonceng. */
const SIDE_LOWER = panel(
  [
    [[7.5, 3.42, 1.27], [7.52, 3.38, 1.28], [7.58, 3.3, 1.24]],
    [[8.1, 3.12, 1.32], [8.1, 2.84, 1.34], [8.16, 2.52, 1.18]],
    [[9.36, 3.26, 1.34], [9.34, 3.06, 1.35], [9.3, 2.8, 1.16]],
    [[10.7, 3.74, 1.3], [10.72, 3.56, 1.3], [10.8, 3.3, 1.08]],
    [[11.4, 4.08, 1.26], [11.46, 3.92, 1.24], [11.5, 3.7, 1.02]],
  ],
  { soft: 0.06 },
);

const SEAT = centredPanel(
  [
    [[8.56, 5.36, 0], [8.58, 5.34, 0.38], [8.58, 5.08, 0.66], [8.6, 4.74, 0.78]],
    [[9.2, 5.18, 0], [9.2, 5.2, 0.8], [9.2, 4.9, 1.12], [9.1, 4.48, 1.16]],
    [[10, 5.08, 0], [10, 5.13, 1.04], [10, 4.84, 1.38], [9.9, 4.36, 1.38]],
    [[10.7, 5.18, 0], [10.7, 5.23, 1.04], [10.7, 4.94, 1.36], [10.6, 4.54, 1.38]],
    [[11.3, 5.46, 0], [11.3, 5.49, 0.92], [11.3, 5.2, 1.22], [11.2, 4.86, 1.28]],
    [[11.8, 5.88, 0], [11.8, 5.88, 0.8], [11.86, 5.6, 1.06], [11.9, 5.2, 1.16]],
    [[12.4, 6.07, 0], [12.4, 6.06, 0.76], [12.5, 5.84, 1], [12.6, 5.5, 1.08]],
    [[13.4, 6.21, 0], [13.4, 6.2, 0.64], [13.4, 6.02, 0.86], [13.4, 5.8, 0.92]],
    [[14.1, 6.28, 0], [14.1, 6.27, 0.46], [14.1, 6.14, 0.66], [14.1, 6, 0.72]],
  ],
  { soft: 0.5 },
);

const TAIL_SIDE = panel(
  [
    [[11.24, 4.9, 1.29], [11.34, 4.52, 1.41], [11.44, 4.08, 1.27]],
    [[11.8, 5.16, 1.2], [11.9, 4.8, 1.38], [12, 4.34, 1.25]],
    [[12.6, 5.52, 1.08], [12.7, 5.2, 1.3], [12.8, 4.72, 1.15]],
    [[13.6, 5.88, 0.9], [13.7, 5.6, 1.1], [13.8, 5.18, 0.98]],
    [[14.6, 6.18, 0.66], [14.7, 5.98, 0.83], [14.74, 5.62, 0.76]],
    [[15.56, 6.46, 0.34], [15.56, 6.36, 0.43], [15.42, 6.12, 0.43]],
  ],
  { soft: 0.05 },
);

const TAIL_LOWER = panel(
  [
    [[11.4, 4.06, 1.26], [11.46, 3.92, 1.24], [11.5, 3.7, 1]],
    [[12, 4.38, 1.23], [12.1, 4.26, 1.2], [12.2, 4.06, 0.9]],
    [[12.8, 4.76, 1.14], [13, 4.66, 1.11], [13.1, 4.5, 0.8]],
    [[13.8, 5.22, 0.97], [14, 5.14, 0.94], [14.1, 5.02, 0.66]],
    [[14.74, 5.66, 0.75], [14.9, 5.62, 0.7], [15, 5.48, 0.5]],
    [[15.42, 6.14, 0.42], [15.5, 6.06, 0.4], [15.5, 5.9, 0.3]],
  ],
  { soft: 0.1 },
);

const TAIL_TOP = centredPanel(
  [
    [[13.9, 6.24, 0], [13.9, 6.24, 0.52], [14, 6, 0.82]],
    [[14.8, 6.46, 0], [14.8, 6.45, 0.44], [14.8, 6.22, 0.63]],
    [[15.74, 6.68, 0], [15.73, 6.67, 0.22], [15.6, 6.48, 0.36]],
  ],
  { soft: 0.08 },
);

/** Lampu belakang, ditulis dari atas ke bawah. */
const TAIL_LAMP = centredPanel(
  [
    [[15.74, 6.64, 0], [15.72, 6.62, 0.2], [15.54, 6.46, 0.36]],
    [[15.7, 6.34, 0], [15.64, 6.34, 0.28], [15.42, 6.28, 0.43]],
    [[15.46, 5.86, 0], [15.42, 5.86, 0.26], [15.26, 5.92, 0.42]],
  ],
  { soft: 0.15 },
);

/** Bawah buntut, ditulis dari belakang ke depan supaya menghadap ke bawah. */
const UNDERTRAY = centredPanel([
  [[15.44, 5.88, 0], [15.44, 5.88, 0.32]],
  [[14.1, 5.04, 0], [14.1, 5.04, 0.66]],
  [[12.2, 4.08, 0], [12.2, 4.08, 0.9]],
  [[11, 3.5, 0], [11, 3.5, 1.04]],
]);

/** Dudukan pelat nomor yang menjulur ke belakang, ditulis dari atas ke bawah. */
const PLATE_HOLDER = centredPanel(
  [
    [[15.08, 5.02, 0], [15.04, 5.02, 0.4], [14.2, 4.84, 0.56]],
    [[15.5, 4.4, 0], [15.46, 4.4, 0.44], [14.9, 4.1, 0.6]],
    [[16.2, 3.5, 0], [16.16, 3.5, 0.42], [15.76, 3.3, 0.56]],
    [[16.8, 2.86, 0], [16.76, 2.86, 0.34], [16.5, 2.72, 0.46]],
    [[17.3, 2.36, 0], [17.28, 2.36, 0.22], [17.1, 2.3, 0.34]],
  ],
  { soft: 0.1 },
);

/** Pelindung bawah mesin yang bersudut. */
const BELLY = panel(
  [
    [[4.14, 0.26, 0.82], [4.06, -0.1, 0.88], [3.74, -0.96, 0.68]],
    [[5.04, 0.72, 1.12], [4.9, 0.06, 1.22], [4.5, -1.04, 0.86]],
    [[5.5, 0.16, 1.2], [5.5, -0.24, 1.26], [5.3, -1.08, 0.9]],
    [[6.4, -0.4, 1.16], [6.4, -0.56, 1.2], [6.2, -1.1, 0.88]],
    [[7.7, -0.72, 1.04], [7.7, -0.8, 1.05], [7.6, -1.08, 0.82]],
  ],
  { soft: 0.05, creases: [1, 2] },
);

const BELLY_FLOOR = centredPanel([
  [[7.6, -1.08, 0], [7.6, -1.08, 0.82]],
  [[5.3, -1.08, 0], [5.3, -1.08, 0.9]],
  [[4.5, -1.04, 0], [4.5, -1.04, 0.86]],
  [[3.74, -0.96, 0], [3.74, -0.96, 0.68]],
]);

/** Pegangan pembonceng di sisi kiri buntut. */
const RAIL = block(
  [
    [[12.6, 5.5, 0.96], [12.6, 5.48, 1.16], [12.7, 5.34, 1.16], [12.7, 5.36, 0.96]],
    [[13.2, 6, 0.92], [13.2, 5.98, 1.14], [13.28, 5.84, 1.14], [13.28, 5.86, 0.92]],
    [[14.2, 6.42, 0.76], [14.2, 6.4, 0.98], [14.26, 6.28, 0.98], [14.26, 6.3, 0.76]],
    [[15.1, 6.6, 0.5], [15.12, 6.59, 0.7], [15.14, 6.47, 0.7], [15.12, 6.48, 0.5]],
    [[15.52, 6.5, 0.3], [15.54, 6.49, 0.42], [15.56, 6.4, 0.42], [15.54, 6.41, 0.3]],
  ],
  0.05,
);

function createBody(): Item[] {
  return [
    ["paint", FENDER.solid],
    ["plastic", FENDER_REAR.solid],
    ["glass", HEADLAMP.solid],
    ["plastic", SCREEN.solid],
    ["plastic", METER.solid],
    ["paint", TANK.solid],
    ["seat", SEAT.solid],
    ["graphite", TAIL_TOP.solid],
    ["glass", TAIL_LAMP.solid],
    ["plastic", UNDERTRAY.solid],
    ["plastic", PLATE_HOLDER.solid],
    ["plastic", BELLY_FLOOR.solid],
    ["plastic", box(1.5, 0.3, 0.9, 0.1).rotateZ(-0.08).translate(14.3, 4.98, 0)],
    ...paired([
      ["paint", FENDER_LEG.solid],
      ["graphite", HEAD_SIDE.solid],
      ["graphite", SHROUD.solid],
      ["graphite", SHROUD_INNER.solid],
      ["graphite", SHROUD_LIP.solid],
      ["paint", SIDE_COVER.solid],
      ["plastic", SIDE_LOWER.solid],
      ["paint", TAIL_SIDE.solid],
      ["plastic", TAIL_LOWER.solid],
      ["graphite", BELLY.solid],
      ["graphite", RAIL],
    ]),
  ];
}

/** Setang lebar dan segitiga penjepit garpu. */
function createSteering(): Item[] {
  const clamp = (x: number, y: number, z: number, length: number): Item => ["graphite", box(0.62, 0.2, length, 0.08).rotateZ(-RAKE).translate(x, y, z)];
  return [
    ["darkSteel", tube([[4.42, 7.78, -1.5], [4.38, 7.74, -1.04], [3.94, 7.36, -0.74], [3.48, 7.02, -0.4], [3.4, 6.98, 0], [3.48, 7.02, 0.4], [3.94, 7.36, 0.74], [4.38, 7.74, 1.04], [4.42, 7.78, 1.5]], 0.115, 64)],
    ...moved(createControls([1, -1]), (shape) => shape.scale(1, 1, 1.1).translate(4.4, 7.74, 0)),
    clamp(3.2, 6.42, 0, 1.6),
    clamp(2.24, 4.32, 0, 1.6),
    ["darkSteel", tube([[2.36, 4.3, 0], [3.3, 6.4, 0]], 0.3, 8)],
    ...paired([
      ["graphite", box(0.6, 0.24, 0.6, 0.12).rotateZ(-RAKE).translate(3.02, 6.5, 0.94)],
      ["graphite", box(0.6, 0.3, 0.6, 0.12).rotateZ(-RAKE).translate(2.08, 4.4, 0.94)],
      ["darkSteel", box(0.3, 0.6, 0.24, 0.08).rotateZ(-RAKE).translate(3.34, 6.74, 0.36)],
    ]),
  ];
}

/** Lampu depan, meter, dan selang di sekitar setang. */
function createFrontDetails(): Item[] {
  return [
    ["graphite", SCREEN.patch([[0.4, 2.2, 0.4, 3.8], [1, 2.1, 1, 3.9], [2, 2.1, 2, 3.9], [2.6, 2.2, 2.6, 3.8]], 0.015)],
    // Kaca meter beserta garis putaran mesin dan angkanya.
    ["glass", METER.patch([[0.16, 1.3, 0.16, 2.7], [0.8, 1.16, 0.8, 2.84], [1.4, 1.3, 1.4, 2.7]], 0.02)],
    ["ceramic", METER.patch([[0.36, 1.5, 0.42, 1.5], [0.32, 2, 0.38, 2], [0.36, 2.5, 0.42, 2.5]], 0.028)],
    ["ceramic", METER.patch([[0.7, 1.7, 0.98, 1.7], [0.7, 2, 0.98, 2], [0.7, 2.3, 0.98, 2.3]], 0.028)],
    ...moved(createIgnition(), (shape) => shape.rotateX(-Math.PI / 2).rotateZ(-RAKE).translate(3.24, 6.52, 0)),
    // Selang rem depan, kabel gas, dan kabel kopling.
    ["rubber", tube([[4.2, 7.9, -1.3], [3.2, 7.7, -1.3], [2.5, 6.9, -0.9], [2.2, 5.4, -0.3], [2.1, 3.9, 0.4], [2, 2.6, 1.2], [1.9, 1.2, 1.18], [1.86, 0.2, 1.1], [1.74, -0.4, 0.96]], 0.055, 60)],
    ["rubber", tube([[4.3, 7.66, -1.8], [3.4, 7.4, -1.3], [3.1, 6.7, -0.7], [3.6, 5.6, -0.4]], 0.045, 28)],
    ["rubber", tube([[4.2, 7.76, 1.6], [3.2, 7.5, 1.2], [2.9, 6.6, 0.6], [3.6, 5, -0.3], [5.9, 2.9, -1.2], [6.7, 1.86, -1.34]], 0.045, 56)],
    ...paired([
      // Dua ruang lampu yang tepi atasnya naik ke luar, lalu lampu siang di atasnya.
      ["lens", HEADLAMP.patch([[0.3, 2.04, 0.5, 2.9], [0.9, 2.04, 1.2, 3.44], [1.5, 2.04, 1.94, 3.62]], 0.02)],
      ["lens", HEADLAMP.patch([[1.64, 2.04, 2.1, 3.64], [2.2, 2.04, 2.8, 3.72], [2.66, 2.04, 3.42, 3.72]], 0.02)],
      ["ceramic", HEADLAMP.patch([[2.78, 2.05, 2.92, 2.05], [3.06, 2.6, 3.19, 2.6], [3.33, 3.2, 3.46, 3.2], [3.55, 3.74, 3.7, 3.7]], 0.03)],
      ["plastic", HEAD_SIDE.patch([[1.12, 0.6, 1.12, 1.5], [1.6, 0.7, 1.6, 2.2], [2.2, 0.8, 2.2, 2.4], [2.7, 1, 2.7, 2]], 0.012)],
      ["darkSteel", HEAD_SIDE.mount(hexagon(0.08, 0, 0.05), [2, 1.5], 0.01)],
      ...moved(createSignal(1, -1), (shape) => shape.translate(2.3, 6.06, 1)),
      ["darkSteel", FENDER_LEG.mount(hexagon(0.06, 0, 0.04), [1, 0.5], 0.005)],
      ["graphite", FENDER.patch([[1, 3.3, 1, 3.44], [2, 3.24, 2, 3.5], [3, 3.24, 3, 3.5], [3.8, 3.3, 3.8, 3.46]], 0.015)],
    ]),
  ];
}

function createTankDetails(): Item[] {
  return [
    // Isi gelap di bawah tangki, supaya cahaya tidak menembus celah antar panel.
    [
      "plastic",
      block([
        [[3.9, 5.5, 0.7], [3.9, 5.5, -0.7], [4, 3.9, -0.7], [4, 3.9, 0.7]],
        [[5.4, 6, 1.3], [5.4, 6, -1.3], [5.4, 3.7, -1.4], [5.4, 3.7, 1.4]],
        [[7.4, 5.6, 0.9], [7.4, 5.6, -0.9], [7.2, 3.9, -1.1], [7.2, 3.9, 1.1]],
        [[8.3, 4.8, 0.7], [8.3, 4.8, -0.7], [8, 4.1, -0.8], [8, 4.1, 0.8]],
      ]),
    ],
    // Lis tengah tangki, tutup bensin, dan sambungannya.
    ["graphite", TANK.patch([[0.2, 3.1, 0.2, 4.9], [1.2, 3.1, 1.2, 4.9], [2.6, 3.2, 2.6, 4.8], [4, 3.3, 4, 4.7], [5.6, 3.36, 5.6, 4.64], [6.9, 3.5, 6.9, 4.5]], 0.02)],
    ...moved(
      [
        ["graphite", turned([[0, 0], [0.42, 0], [0.42, 0.06], [0, 0.06]], 40)],
        ["chrome", turned([[0, 0.05], [0.34, 0.05], [0.34, 0.1], [0.3, 0.13], [0, 0.13]], 40)],
        ["darkSteel", box(0.22, 0.08, 0.02, 0.03).translate(0, 0, 0.135)],
        ...around(6).map((turn): Item => ["steel", hexagon(0.028, 0.05, 0.08).translate(Math.cos(turn) * 0.38, Math.sin(turn) * 0.38, 0)]),
      ],
      (shape) => TANK.mount(shape, [2.5, 4], 0.03),
    ),
    ...paired([
      // Bagian depan tangki yang gelap di samping kepala kemudi.
      ["plastic", TANK.patch([[0.04, 5.2, 0.04, 7.95], [0.4, 5.5, 0.4, 7.95], [0.72, 6, 0.72, 7.95], [0.96, 6.6, 0.9, 7.95]], 0.015)],
      ["ceramic", SHROUD.patch([[0.4, 0.8, 0.4, 0.86], [1.2, 0.78, 1.2, 0.86], [1.9, 0.76, 1.9, 0.82]], 0.015)],
      // Dua celah angin miring dan cekungan di panel dalam.
      ["plastic", SHROUD_INNER.patch([[0.56, 2.04, 0.82, 2.04], [0.78, 2.45, 1.04, 2.45], [1, 2.86, 1.26, 2.86]], 0.015)],
      ["plastic", SHROUD_INNER.patch([[1.16, 2.02, 1.46, 2.02], [1.36, 2.38, 1.66, 2.38], [1.54, 2.74, 1.86, 2.74]], 0.015)],
      ["plastic", SHROUD_INNER.patch([[1.76, 2.1, 2.08, 2.76], [2.3, 2.2, 2.5, 2.78], [2.85, 2.4, 2.92, 2.8], [3.3, 2.7, 3.3, 2.84]], 0.015)],
      ["plastic", SHROUD_INNER.patch([[2.5, 1.36, 2.7, 1.84], [3.2, 1.36, 3.3, 1.92], [3.9, 1.44, 3.9, 1.96], [4.3, 1.7, 4.2, 2]], 0.015)],
      ["darkSteel", SHROUD_LIP.mount(hexagon(0.06, 0, 0.04), [0.5, 1.5], 0.005)],
      ["darkSteel", SHROUD_INNER.mount(hexagon(0.06, 0, 0.04), [4.3, 2.2], 0.005)],
    ]),
  ];
}

function createRearDetails(): Item[] {
  return [
    ["rubber", SEAT.seam([[4.3, 0.5], [4.36, 1.4], [4.4, 2.2], [4.42, 3], [4.4, 3.8], [4.36, 4.6], [4.3, 5.5]], 0.018)],
    ["lens", TAIL_LAMP.patch([[0.3, 1.1, 0.3, 2.9], [0.9, 1, 0.9, 3], [1.5, 1.1, 1.5, 2.9]], 0.02)],
    ...moved(createNumberPlate(), (shape) => shape.rotateZ(0.86).translate(15.96, 4.02, 0)),
    ["plastic", box(0.34, 0.12, 0.6, 0.05).rotateZ(-0.4).translate(15.28, 4.84, 0)],
    ["glass", box(0.05, 0.22, 0.46, 0.05).rotateZ(0.86).translate(16.7, 3.06, 0)],
    ...paired([
      ["rubber", SEAT.seam([[0.6, 4.5], [1.5, 4.56], [2.5, 4.56], [3.5, 4.56], [4.5, 4.5], [5.5, 4.5], [6.5, 4.5], [7.4, 4.5]], 0.018)],
      ["graphite", TAIL_SIDE.patch([[1.1, 1.24, 1.1, 1.56], [2, 1.2, 2, 1.66], [3, 1.22, 3, 1.62], [4.1, 1.3, 4.1, 1.5]], 0.015)],
      ["ceramic", TAIL_SIDE.patch([[1.3, 0.72, 1.3, 0.8], [2.4, 0.7, 2.4, 0.78], [3.8, 0.7, 3.8, 0.76]], 0.015)],
      ["darkSteel", SIDE_LOWER.mount(hexagon(0.08, 0, 0.05), [1.1, 1.3], 0.005)],
      ["ceramic", SIDE_COVER.patch([[1.1, 0.72, 1.1, 0.8], [2, 0.7, 2, 0.78], [2.8, 0.76, 2.8, 0.8]], 0.012)],
      ...moved(createSignal(1, 1), (shape) => shape.translate(15.02, 4.86, 0.42)),
    ]),
  ];
}

/** Rangka utama kotak yang melebar dari kepala kemudi ke dudukan lengan ayun. */
function createFrame(): Item[] {
  const spar = roundedShape([[5.6, 4.5], [6.9, 4.3], [8.2, 3.3], [9.05, 1.7], [9.25, 0.1], [8.9, -0.4], [8.5, -0.3], [8.36, 1.2], [7.66, 2.76], [6.5, 3.6], [5.6, 3.8]], 0.3);
  const inset = roundedShape([[6.6, 4.04], [7.9, 3.1], [8.62, 1.7], [8.5, 1.62], [7.72, 2.96], [6.6, 3.76]], 0.1);
  const heel = roundedShape([[8.86, -0.1], [8.9, 0.7], [9.3, 1.2], [9.6, 1.56], [10.16, 1.78], [10.06, 1.16], [9.6, 0.56], [9.24, -0.06], [9.04, -0.26]], 0.1);
  heel.holes.push(roundedShape([[9.5, 0.86], [9.74, 1.3], [9.92, 1.42], [9.86, 1.1]], 0.05));
  const stay = roundedShape([[9.98, 2.86], [10.24, 2.98], [10.68, 3.3], [10.96, 3.34], [11.2, 2.46], [11.46, 2.3], [11.98, 2.86], [12.26, 2.96], [12.36, 2.78], [11.7, 1.84], [11.34, 1.92], [10.16, 2.6]], 0.08);
  stay.holes.push(roundedShape([[10.54, 2.72], [10.82, 2.94], [10.96, 2.44]], 0.05), roundedShape([[11.62, 2.16], [12.14, 2.7], [12.2, 2.64], [11.74, 2.04]], 0.03));
  const armRow = (x: number, y: number, z: number, tall: number): Triple[] => [[x, y + tall, z - 0.1], [x, y + tall, z + 0.1], [x, y - tall, z + 0.1], [x, y - tall, z - 0.1]];
  return [
    ["darkSteel", tube([[2.7, 4.9, 0], [3.9, 2.6, 0], [4.5, 0.6, 0], [5.1, -0.7, 0]], 0.18, 40)],
    ...paired([
      ["graphite", plate(spar, 0.84, 1.1, 0.06, 10)],
      ["darkSteel", plate(inset, 1.09, 1.13, 0.012, 10)],
      ["darkSteel", tube([[2.9, 5.3, 0.2], [4.2, 4.8, 0.9], [5.8, 4.1, 0.96]], 0.22, 24)],
      ["steel", turned([[0, 0], [0.24, 0], [0.24, 0.05], [0.12, 0.08], [0, 0.08]], 28).translate(8.86, 0.58, 1.1)],
      ["steel", hexagon(0.09, 1.12, 1.18).translate(8.02, 2.62, 0)],
      ["darkSteel", tube([[7.6, 4.1, 0.9], [9.6, 4.2, 0.86], [12.6, 5.1, 0.6]], 0.12, 32)],
      ["darkSteel", tube([[8.75, 2.36, 0.95], [10.1, 2.84, 1.02], [10.9, 3.3, 1], [11.9, 4.3, 0.8]], 0.1, 32)],
      // Lengan ayun kotak dengan penyetel rantai di ujungnya.
      ["graphite", block([armRow(9, 0.6, 1.36, 0.34), armRow(10.4, 0.5, 1.48, 0.36), armRow(12, 0.28, 1.58, 0.32), armRow(13.84, 0.04, 1.64, 0.26)], 0.05)],
      ["steel", box(0.62, 0.3, 0.06, 0.05).translate(WHEELBASE + 0.06, REAR_AXLE_Y, 1.72)],
      ["steel", hexagon(0.18, 1.74, 1.86).translate(WHEELBASE, REAR_AXLE_Y, 0)],
      ["steel", hexagon(0.07, -0.16, 0.16).rotateY(Math.PI / 2).translate(WHEELBASE + 0.9, REAR_AXLE_Y, 1.62)],
      // Injakan kaki pengendara dan pembonceng dengan dudukan aluminium.
      ["steel", plate(heel, 1.58, 1.68, 0.03)],
      ["steel", tube([[9.04, 0.5, 1.06], [9.04, 0.5, 1.6]], 0.1, 4)],
      ["steel", tube([[9.04, -0.04, 1.06], [9.04, -0.04, 1.6]], 0.1, 4)],
      ...bolts([[9.06, 0.5], [9.5, 0.92]], 1.68, 1.74, 0.07),
      ...createPeg([9, -0.06, 1.66], 0.92, 1),
      ["steel", plate(stay, 1.12, 1.24, 0.03)],
      ...bolts([[10.14, 2.8], [10.84, 3.22]], 1.24, 1.32, 0.09),
      ...createPeg([11.52, 2.02, 1.34], 0.78, 1),
    ]),
    ...moved(createShockAbsorber(), (shape) => shape.scale(1.25, 0.86, 1.25).rotateZ(0.3).translate(9.5, 2.5, 0)),
  ];
}

/** Rumah mesin. Silinder dan kepalanya berdiri di depan, digambar oleh model mesin. */
function createEngineCase(): Item[] {
  const crankcase = roundedShape([[5.5, -0.5], [5.44, 0.7], [6, 1.36], [7.2, 1.74], [8.4, 1.72], [9.1, 1.1], [9.2, 0.2], [8.8, -0.74], [7.6, -1], [6.1, -0.98]], 0.24);
  return [
    ["darkSteel", plate(crankcase, -1, 1, 0.16)],
    // Sisi kiri: tutup magnet yang bulat dan tutup gir depan.
    [
      "castMetal",
      turned([[1, 0.92], [1, 1.24], [0.93, 1.34], [0.8, 1.36], [0.74, 1.46], [0.62, 1.46], [0.56, 1.4], [0.32, 1.4], [0.28, 1.46], [0, 1.46]], 56).translate(CRANK.x, CRANK.y, 0),
    ],
    ["graphite", plate(cover({ x: 8.12, y: 0.42 }, OUTPUT_SHAFT, 0.62, 0.7), 1.04, 1.52, 0.07, 28)],
    // Tutup kepala silinder.
    ["graphite", box(1.36, 0.74, 1.62, 0.2).rotateZ(CYLINDER_TILT).translate(5.54, 2.92, 0)],
    // Tutup kopling di kanan.
    ["castMetal", plate(cover({ x: 6.6, y: 0.24 }, MAIN_SHAFT, 0.92, 1.14), -1.66, -0.9, 0.12, 32)],
    // Radiator di depan rangka.
    ["steel", box(0.24, 1.7, 1.5, 0.05).rotateZ(0.42).translate(3.42, 2.62, 0)],
    // Rumah saringan udara di bawah tangki.
    ["plastic", box(2.2, 1.1, 1.5, 0.3).rotateZ(-0.12).translate(7.4, 3.9, 0)],
  ];
}

function createEngineDetails(): Item[] {
  const left = (shape: BufferGeometry) => shape.translate(CRANK.x, CRANK.y, 0);
  const right = (shape: BufferGeometry) => shape.translate(MAIN_SHAFT.x, MAIN_SHAFT.y, 0);
  const onHead = (shape: BufferGeometry) => shape.rotateZ(CYLINDER_TILT).translate(5.54, 2.92, 0);
  const onRadiator = (shape: BufferGeometry) => shape.rotateZ(0.42).translate(3.42, 2.62, 0);
  const headPlug = (x: number) => onHead(turned([[0, 0.78], [0.21, 0.78], [0.21, 0.84], [0.16, 0.88], [0, 0.88]], 32).translate(x, -0.04, 0));
  return [
    // Rusuk, cincin, dan baut di tutup magnet.
    ...around(14).map((turn): Item => ["castMetal", left(box(0.14, 0.05, 0.08, 0.015).translate(0.87, 0, 1.36).rotateZ(turn))]),
    ["graphite", left(turned([[0.6, 1.45], [0.76, 1.45], [0.74, 1.475], [0.62, 1.475]], 48))],
    ["steel", left(hexagon(0.15, 1.44, 1.52))],
    ...bolts([[5.62, 0.92], [5.64, -0.5], [6.52, 1.34], [7.36, 1.02], [6.5, -0.88]], 0.96, 1.12),
    ...bolts([[7.96, 0.9], [7.9, -0.02], [8.84, 0.94], [8.86, -0.04]], 1.5, 1.58, 0.08),
    // Baut, sirip, dan tutup busi di kepala silinder.
    ...[-0.62, 0.62].flatMap((z) => [-0.5, 0.5].map((x): Item => ["steel", onHead(hexagon(0.08, 0, 0.07).rotateX(-Math.PI / 2).translate(x, 0.36, z))])),
    ...[-0.4, 0, 0.4].map((z): Item => ["graphite", onHead(box(1.1, 0.06, 0.1, 0.02).translate(0, 0.39, z))]),
    ...paired([
      ["steel", headPlug(0.28)],
      ["steel", headPlug(-0.34)],
      // Tangki samping radiator.
      ["graphite", onRadiator(box(0.32, 1.8, 0.22, 0.08).translate(0, 0, 0.82))],
      ["steel", hexagon(0.1, 0.17, 0.25).translate(4.52, 0.62, 0)],
    ]),
    // Sirip radiator.
    ...Array.from({ length: 13 }, (_, i): Item => ["darkSteel", onRadiator(box(0.03, 0.035, 1.46, 0.01).translate(-0.13, -0.74 + i * 0.123, 0))]),
    // Dudukan mesin di depan silinder.
    ...paired([
      ["darkSteel", plate(roundedShape([[4.1, 2.44], [4.7, 2.3], [4.72, 2], [5.06, 1.1], [4.94, 0.84], [4.66, 0.92], [4.36, 1.9], [4.06, 2.2]], 0.1), 1.02, 1.1, 0.03)],
      ...bolts([[4.28, 2.26], [4.84, 1.02]], 1.1, 1.18, 0.09),
    ]),
    ["steel", onRadiator(turned([[0, 0], [0.13, 0], [0.13, 0.12], [0, 0.12]], 20).rotateX(-Math.PI / 2).translate(0, 0.88, -0.6))],
    ["rubber", tube([[3.3, 3.3, 0.8], [4, 3.3, 0.94], [4.7, 2.9, 0.8], [5.1, 2.4, 0.6]], 0.13, 28)],
    ["rubber", tube([[3.76, 1.94, -0.82], [4.6, 1.2, -1], [5.4, 0.9, -1.06], [6, 0.72, -1.1]], 0.13, 28)],
    ["rubber", tube([[5.9, 2.7, 0.7], [6.3, 2.9, 0.84], [6.9, 3.4, 0.6]], 0.05, 20)],
    // Tutup kopling: cincin, lubang oli, saringan oli, dan tuas pembebas.
    ["graphite", right(turned([[0, -1.99], [0.66, -1.99], [0.75, -1.93], [0.8, -1.76], [0.88, -1.7], [0.88, -1.64], [0, -1.64]], 48))],
    ["castMetal", right(turned([[0.44, -2.03], [0.55, -2.03], [0.55, -1.98], [0.44, -1.98]], 44))],
    ["steel", right(hexagon(0.13, -2.05, -1.98))],
    ["darkSteel", turned([[0, -1.82], [0.16, -1.82], [0.2, -1.78], [0.2, -1.64], [0, -1.64]], 28).translate(6.62, 0.86, 0)],
    ["castMetal", turned([[0, -1.78], [0.34, -1.78], [0.4, -1.72], [0.4, -1.64], [0, -1.64]], 36).translate(6.36, 0.02, 0)],
    ...bolts([[5.95, 0.9], [5.86, -0.36], [7, 1.3], [7.7, 1.68], [8.5, 1.18], [8.66, 0.24], [8, -0.44], [7.1, -0.6]], -1.76, -1.64),
    ["steel", tube([[7.3, 1.62, -1.3], [7.2, 1.7, -1.3], [6.7, 1.86, -1.3]], 0.07, 12)],
    ["castMetal", turned([[0, -1.5], [0.16, -1.5], [0.16, -1.1], [0, -1.1]], 24).translate(7.34, 1.6, 0)],
    // Motor starter di belakang silinder.
    ["darkSteel", turned([[0, -0.6], [0.26, -0.6], [0.3, -0.54], [0.3, 0.44], [0.2, 0.5], [0, 0.5]], 32).translate(7.2, 1.98, 0.2)],
    // Injektor dan throttle.
    ["darkSteel", tube([[6.5, 2.6, 0], [6.85, 2.74, 0], [7.15, 2.82, 0]], 0.22, 12)],
    ["steel", box(0.5, 0.7, 0.66, 0.12).rotateZ(0.2).translate(7.3, 2.86, 0)],
    ["graphite", turned([[0, 0.3], [0.24, 0.3], [0.24, 0.42], [0, 0.42]], 28).translate(7.3, 2.86, 0)],
    ["darkSteel", ellipsoid(0.12, 0.2, 0.12).translate(6.8, 3.04, 0)],
  ];
}

function createExhaust(): Item[] {
  return [
    ["darkSteel", tube([[5, 2.08, 0], [4.5, 1.9, -0.16], [4.4, 0.9, -0.44], [4.9, -0.4, -0.7], [6.6, -1.2, -1.1], [8.4, -1.06, -1.5], [9.7, -0.44, -1.8]], 0.18, 64)],
    ["steel", turned([[0.17, -0.07], [0.3, -0.07], [0.3, 0.07], [0.17, 0.07]], 28).rotateY(Math.PI / 2).rotateZ(0.36).translate(4.94, 2.06, 0)],
    ...createAngularMuffler({ from: [9.5, -0.52, -1.8], to: [14.1, 1.7, -2], size: 0.66 }),
    ["darkSteel", plate(roundedShape([[11.2, 1.96], [11.6, 1.96], [12.1, 1], [11.6, 0.8]], 0.12), -1.44, -1.34, 0.02)],
  ];
}

/** Pedal gigi di kiri, pedal rem di kanan, dan standar samping yang terlipat. */
function createFootControls(): Item[] {
  return [
    ["steel", tube([[8.96, -0.14, 1.72], [7.7, -0.34, 1.7], [6.95, -0.12, 1.74]], 0.075, 24)],
    ...moved(createPeg([0, 0, 0], 0.5, 1), (shape) => shape.scale(0.85, 1, 1).translate(6.95, -0.12, 1.7)),
    // Batang penghubung ke poros pemindah gigi.
    ["steel", tube([[8.3, -0.24, 1.66], [7.9, 0.02, 1.6], [7.5, -0.42, 1.44]], 0.045, 16)],
    ["steel", tube([[8.96, -0.14, -1.72], [7.8, -0.42, -1.86], [6.95, -0.24, -1.9]], 0.075, 24)],
    ["rubber", box(0.3, 0.14, 0.5, 0.05).translate(6.9, -0.18, -2.06)],
    ["steel", tube([[8.8, -0.5, -1.3], [10.6, -0.5, -1.24], [12.5, -0.66, -1.06]], 0.045, 8)],
    ["darkSteel", tube([[8.2, -0.75, 1.1], [9.4, -0.98, 1.4], [10.9, -1.1, 1.5]], 0.1, 24)],
    ["darkSteel", box(0.46, 0.07, 0.3, 0.05).translate(11, -1.13, 1.52)],
    ["steel", tube([[8.4, -0.66, 1.2], [9.6, -0.86, 1.52]], 0.055, 6)],
  ];
}

/** Penutup rantai bagian atas. Bawahnya terbuka, jadi rantainya terlihat. */
function createChainGuard(): Item {
  const shape = roundedShape([[9.3, 1.2], [9.9, 1.82], [10.7, 1.86], [11.8, 1.44], [13.3, 1.18], [13.76, 0.9], [13.62, 0.8], [13.1, 1.02], [11.4, 1.1], [9.3, 1.02]], 0.07);
  return ["plastic", plate(shape, CHAIN_Z - 0.2, CHAIN_Z + 0.22, 0.03)];
}

/** Semua bagian motor sport yang tidak ikut berputar, di luar sistem yang bisa dipelajari. */
export const BODYWORK = mergeByFinish([
  ...createUpsideDownFork({ rake: RAKE, offset: 0.14, lower: 2.5, upper: 7.05, spread: 0.94, caliper: [1.78, 0, 0.84] }),
  ...createSteering(),
  ...createBody(),
  ...createFrame(),
  ...createEngineCase(),
  ...createExhaust(),
  ...createFootControls(),
  createChainGuard(),
]);

/** Panel, lampu, kabel, dan baut di permukaan motor. */
export const DETAILS = mergeByFinish([
  ...createFrontDetails(),
  ...createTankDetails(),
  ...createRearDetails(),
  ...createEngineDetails(),
]);
