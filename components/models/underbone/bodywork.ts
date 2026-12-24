import { Shape, Vector3 } from "three";
import { LoftGeometry } from "three/addons/geometries/LoftGeometry.js";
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
  standing,
} from "@/components/models/motorcycle/shapes";
import { hexagon, plate, roundedShape, tube, turned } from "@/components/viewer/geometry";

// BELUM DIVERIFIKASI: bentuk umum motor bebek, bukan salinan satu merek.
// Rantai dan pedal gigi ada di sisi kiri, kopling dan knalpot di sisi kanan.

export const WHEELBASE = 12.4;
export const REAR_AXLE_Y = 0.04;
/** Ban 17 inci lebih besar dan lebih ramping daripada ban motor matic. */
export const FRONT_WHEEL_SCALE = [1.12, 1.12, 0.8] as const;
export const REAR_WHEEL_SCALE = [1.135, 1.135, 0.92] as const;

type Point = { x: number; y: number };
export const CRANK: Point = { x: 6.7, y: 0.3 };
/** Poros masuk transmisi, tempat kopling sekunder. */
export const MAIN_SHAFT: Point = { x: 7.62, y: 0.5 };
/** Poros keluar transmisi, tempat gir depan. */
export const OUTPUT_SHAFT: Point = { x: 8.42, y: 0.34 };
export const CHAIN_Z = 0.95;
/** Kemiringan silinder ke depan, dalam radian. Hampir mendatar. */
export const CYLINDER_TILT = Math.PI / 2 - 0.12;

/** Jari-jari kawat, berselang-seling ke kiri dan ke kanan tromol. */
function createSpokes(): Item[] {
  return Array.from({ length: 36 }, (_, i): Item => {
    const angle = (i / 36) * Math.PI * 2;
    const side = i % 2 === 0 ? 1 : -1;
    const lean = i % 4 < 2 ? 0.5 : -0.5;
    return [
      "chrome",
      tube(
        [
          [Math.cos(angle + lean) * 0.38, Math.sin(angle + lean) * 0.38, 0.32 * side],
          [Math.cos(angle) * 1.68, Math.sin(angle) * 1.68, 0.05 * side],
        ],
        0.018,
        1,
      ),
    ];
  });
}

export const WHEEL = createWheel(createSpokes());

/** Sayap depan: lembar melengkung yang membungkus kaki, terbuka ke belakang. */
function createLegShield() {
  // Tiap baris: [tinggi, sisi terdepan, setengah lebar, panjang ke belakang].
  const rows = [
    [0.42, 5.62, 1.4, 0.25], [0.8, 5.1, 1.76, 0.85], [1.6, 4.72, 1.96, 1.25], [2.6, 4.25, 2.04, 1.5], [3.6, 3.8, 1.94, 1.55],
    [4.5, 3.4, 1.66, 1.35], [5.3, 3.1, 1.32, 1.05], [5.9, 2.98, 1, 0.75], [6.25, 3.02, 0.7, 0.5], [6.42, 3.1, 0.42, 0.25],
  ];
  const sections = rows.map(([height, front, half, depth]) => {
    const at = (t: number, inset: number) =>
      new Vector3(front + inset + (depth - inset) * Math.abs(t) ** 2.6, height, Math.sin((t * Math.PI) / 2) * (half - inset));
    const edge = Array.from({ length: 25 }, (_, i) => i / 12 - 1);
    return [...edge.map((t) => at(t, 0)), ...edge.toReversed().map((t) => at(t, 0.07))];
  });
  return new LoftGeometry(sections, { capStart: true, capEnd: true });
}

function createFront(): Item[] {
  return [
    ["paint", createLegShield()],
    [
      "paint",
      standing([
        [2.3, 4.1, 0.1, 0.4, 0.5], [3, 3.68, 0.42, 0.6, 0.9], [4, 3.2, 0.7, 0.7, 1.1], [5, 2.95, 0.82, 0.6, 1.12],
        [5.8, 2.96, 0.66, 0.45, 0.94], [6.3, 3.05, 0.4, 0.3, 0.66], [6.5, 3.1, 0.2, 0.2, 0.4],
      ], 2.5, 10),
    ],
    // Panel dalam menutup rongga di belakang sayap.
    [
      "plastic",
      standing([[2.7, 4.8, 0.3, 0.3, 0.8], [3.6, 4.4, 0.3, 0.4, 1.12], [4.6, 3.95, 0.3, 0.46, 1.06], [5.5, 3.6, 0.3, 0.42, 0.82], [6.1, 3.42, 0.25, 0.34, 0.54], [6.4, 3.4, 0.12, 0.18, 0.3]], 3),
    ],
    ["plastic", lying([[2.2, 5, 0.12, 0.16, 0.5], [2.34, 5, 0.26, 0.3, 0.78], [2.8, 5, 0.3, 0.34, 1.06]], 3)],
    ...bothSides((side): Item => ["glass", ellipsoid(0.46, 0.24, 0.16).rotateY(0.52 * side).translate(2.52, 5.02, 0.9 * side)]),
    ["plastic", tube([[3.2, 6.2, 0], [3.45, 7, 0]], 0.36)],
  ];
}

/** Batok kepala dengan lampu depan. Di gagang kiri tidak ada tuas, karena koplingnya otomatis. */
function createHandlebar(): Item[] {
  return [
    [
      "paint",
      lying([
        [2.12, 7.08, 0.02, 0.02, 0.05], [2.2, 7.08, 0.4, 0.4, 0.86], [2.45, 7.1, 0.56, 0.52, 1.24], [3, 7.18, 0.62, 0.55, 1.44],
        [3.6, 7.28, 0.52, 0.5, 1.42], [4.2, 7.36, 0.32, 0.36, 1.12], [4.5, 7.4, 0.1, 0.14, 0.7],
      ], 2.8),
    ],
    ["glass", lying([[1.94, 6.9, 0.02, 0.02, 0.05], [2.01, 6.9, 0.28, 0.3, 0.8], [2.25, 6.92, 0.4, 0.4, 1.22], [2.7, 6.97, 0.4, 0.44, 1.46], [2.95, 7, 0.36, 0.44, 1.52]], 3)],
    ["ceramic", tube([[2.5, 7.36, -1.2], [2.2, 7.32, -0.74], [2.1, 7.3, 0], [2.2, 7.32, 0.74], [2.5, 7.36, 1.2]], 0.045, 40)],
    ["glass", ellipsoid(0.46, 0.08, 0.8).rotateZ(-0.34).translate(3.85, 7.66, 0)],
    ...moved(createGrips([-1]), (shape) => shape.translate(3.7, 7.24, 0)),
  ];
}

function createRear(): Item[] {
  return [
    [
      "plastic",
      lying([
        [3.75, 4.7, 0.5, 0.5, 0.5], [4.5, 3.85, 0.52, 0.6, 0.58], [5.5, 3, 0.48, 0.66, 0.62], [6.5, 2.72, 0.5, 0.7, 0.68],
        [7.4, 2.9, 0.7, 0.8, 0.72],
      ], 3),
    ],
    [
      "paint",
      lying([
        [6.6, 3.5, 0.7, 0.8, 0.4], [6.75, 3.5, 1.05, 1.1, 0.68], [7.4, 3.6, 1.14, 1.2, 0.98], [8.6, 3.86, 1, 1.16, 1.24],
        [10.2, 4.25, 0.76, 0.98, 1.3], [12, 4.72, 0.52, 0.72, 1.12], [13.6, 5.14, 0.34, 0.46, 0.84], [14.5, 5.38, 0.16, 0.22, 0.56],
      ], 2.9),
    ],
    [
      "plastic",
      lying([[7.5, 2.9, 0.05, 0.05, 1.06], [8.2, 3.1, 0.2, 0.18, 1.34], [9.8, 3.62, 0.24, 0.2, 1.37], [11.6, 4.2, 0.17, 0.15, 1.2], [13.2, 4.72, 0.06, 0.06, 0.9]], 4),
    ],
    [
      "seat",
      lying([
        [6.3, 4.72, 0.1, 0.16, 0.4], [6.6, 4.78, 0.28, 0.26, 0.76], [7.8, 4.86, 0.36, 0.32, 1.1], [9.4, 5.02, 0.4, 0.32, 1.28],
        [10.2, 5.22, 0.46, 0.34, 1.3], [11.6, 5.45, 0.42, 0.32, 1.2], [12.9, 5.68, 0.32, 0.24, 0.96], [13.5, 5.76, 0.14, 0.14, 0.62],
      ], 3.2),
    ],
    [
      "chrome",
      tube(
        [[11.6, 4.9, 1.16], [12, 5.34, 1.42], [13, 5.74, 1.36], [14.1, 6.02, 0.96], [14.7, 6.12, 0], [14.1, 6.02, -0.96], [13, 5.74, -1.36], [12, 5.34, -1.42], [11.6, 4.9, -1.16]],
        0.11,
        64,
      ),
    ],
    ["glass", ellipsoid(0.24, 0.24, 0.66).translate(14.42, 5.3, 0)],
    ...bothSides((side): Item => ["glass", ellipsoid(0.3, 0.14, 0.18).translate(14.2, 4.95, 0.78 * side)]),
    ["plastic", plate(roundedShape([[12.7, 4.5], [14.2, 4.85], [15.5, 2.9], [15.42, 2.7], [14.3, 3.9], [12.6, 3.9]], 0.14), -0.46, 0.46, 0.04)],
    ["plastic", createFender(2.96, 0.5, 0.25, 1.85)
      .translate(WHEELBASE, REAR_AXLE_Y, 0)],
    ["steel", box(1, 0.05, 1.8, 0.02).rotateZ(-1.05).translate(15.1, 3.62, 0)],
  ];
}

function createFrame(): Item[] {
  return [
    ["darkSteel", tube([[2.75, 5.5, 0], [3.2, 6.4, 0]], 0.28)],
    ["darkSteel", tube([[3.1, 5.5, 0], [4.5, 3.8, 0], [6.2, 2.5, 0], [8.2, 2, 0], [8.95, 0.6, 0]], 0.2, 48)],
    ...bothSides((side): Item[] => [
      ["darkSteel", tube([[6.6, 2.5, 0.45 * side], [8.6, 3.2, 0.8 * side], [11.3, 4.3, 0.8 * side], [13.8, 5, 0.5 * side]], 0.12, 40)],
      // Lengan ayun. Ujungnya di luar gir, supaya rantai punya tempat.
      ["darkSteel", tube([[8.95, 0.55, 0.62 * side], [10.2, 0.34, 0.8 * side], [WHEELBASE, REAR_AXLE_Y, 1.24 * side]], 0.16, 32)],
      ["steel", hexagon(0.16, -0.08, 0.08).translate(WHEELBASE, REAR_AXLE_Y, 1.46 * side)],
      ...moved(createShockAbsorber(), (shape) => shape.scale(1, 1.18, 1).rotateZ(0.2).translate(11.7, 2.2, 1.36 * side)),
    ]).flat(),
  ];
}

/** Mesin tidur: silindernya hampir mendatar. Silinder dan kepalanya digambar oleh model mesin. */
function createEngineCase(): Item[] {
  const cover = (from: Point, to: Point, radius: number, endRadius: number) =>
    new Shape()
      .absarc(from.x, from.y, radius, Math.PI / 2, Math.PI * 1.5, false)
      .absarc(to.x, to.y, endRadius, -Math.PI / 2, Math.PI / 2, false)
      .closePath();
  const bolts = (points: [number, number][], from: number, to: number) =>
    points.map(([x, y]): Item => ["darkSteel", hexagon(0.08, from, to).translate(x, y, 0)]);
  return [
    [
      "castMetal",
      lying([[5.7, 0.3, 0.5, 0.5, 0.55], [6, 0.3, 0.78, 0.84, 0.84], [7.2, 0.36, 0.92, 0.94, 0.9], [8.5, 0.4, 0.8, 0.8, 0.84], [9.1, 0.42, 0.42, 0.44, 0.6]], 3.6),
    ],
    // Tutup kepala silinder.
    ["castMetal", box(0.88, 0.5, 1.06, 0.14).rotateZ(CYLINDER_TILT).translate(4.86, 0.52, 0)],
    // Sisi kiri: rumah magnet dan tutup gir depan.
    ["castMetal", plate(cover(CRANK, { x: 7.5, y: 0.34 }, 0.86, 0.66), 0.72, 1.2, 0.08, 28)],
    ["castMetal", turned([[0, 1.2], [0.56, 1.2], [0.56, 1.3], [0.5, 1.38], [0, 1.38]], 48).translate(CRANK.x, CRANK.y, 0)],
    ["plastic", plate(cover({ x: 8.1, y: 0.36 }, OUTPUT_SHAFT, 0.55, 0.62), 1.12, 1.34, 0.06, 28)],
    ...bolts([[6.05, 0.95], [6.05, -0.35], [7.55, 0.88], [7.5, -0.2]], 1.18, 1.27),
    ...bolts([[7.95, 0.68], [8.6, -0.02]], 1.32, 1.41),
    // Sisi kanan: tutup kopling yang melebar ke dua poros.
    ["castMetal", plate(cover(CRANK, MAIN_SHAFT, 0.84, 0.94), -1.62, -0.8, 0.1, 28)],
    ["castMetal", turned([[0, -1.74], [0.5, -1.74], [0.58, -1.66], [0.58, -1.6], [0, -1.6]], 48).translate(MAIN_SHAFT.x, MAIN_SHAFT.y, 0)],
    // Saluran masuk dan rumah throttle.
    ["darkSteel", tube([[5.35, 0.95, 0], [5.5, 1.5, 0], [6, 1.86, 0]], 0.18, 20)],
    ["steel", turned([[0, -0.4], [0.3, -0.4], [0.3, 0.4], [0, 0.4]], 28).rotateY(Math.PI / 2).translate(6.3, 1.92, 0)],
  ];
}

function createExhaust(): Item[] {
  return [
    ["darkSteel", tube([[5.2, -0.05, 0], [5.15, -0.6, -0.1], [5.7, -1.02, -0.6], [7.6, -1.16, -1.3], [9.4, -0.94, -1.62]], 0.15, 48)],
    ["darkSteel", lying([[9.1, -0.94, 0.17, 0.17, 0.17], [9.7, -0.84, 0.4, 0.4, 0.36], [13.6, 0.02, 0.48, 0.48, 0.42], [14.6, 0.22, 0.36, 0.36, 0.32]], 2.1).translate(0, 0, -1.72)],
    ["steel", plate(roundedShape([[10, -0.66], [13, 0.02], [13, 0.34], [10, -0.36]], 0.1), -2.2, -2.12, 0.02)],
    ["chrome", turned([[0.1, -0.2], [0.17, -0.2], [0.17, 0.2], [0.1, 0.2]], 24).rotateY(Math.PI / 2).translate(14.7, 0.24, -1.72)],
  ];
}

/** Pedal gigi depan-belakang di kiri. Pedal rem dan engkol kaki di kanan. */
function createFootControls(): Item[] {
  const pad = (x: number, y: number, z: number): Item => ["rubber", box(0.26, 0.2, 0.62, 0.08).translate(x, y, z)];
  return [
    ["steel", tube([[5.75, -0.22, 2.02], [6.6, -0.5, 1.5], [7.35, -0.52, 1.42], [8.1, -0.44, 1.5], [8.9, -0.14, 2.02]], 0.075, 40)],
    pad(5.72, -0.2, 2.2),
    pad(8.94, -0.12, 2.2),
    ["steel", tube([[7.6, -0.5, -1.5], [6.6, -0.62, -1.75], [5.8, -0.3, -2]], 0.075, 32)],
    pad(5.76, -0.24, -2.2),
    ["steel", tube([[8.3, -0.1, -1.6], [8.7, 0.9, -1.72], [8.95, 1.55, -1.8]], 0.08, 24)],
    ["rubber", tube([[8.95, 1.55, -1.72], [8.98, 1.58, -2.5]], 0.11, 8)],
    ["darkSteel", tube([[7.35, -0.95, -2.7], [7.35, -0.95, 2.7]], 0.08, 8)],
    ...bothSides((side): Item[] => [
      ["rubber", tube([[7.35, -0.95, 1.9 * side], [7.35, -0.95, 2.8 * side]], 0.15, 8)],
      ["steel", tube([[9.7, 0.5, 0.9 * side], [9.85, 0.1, 1.5 * side], [9.85, 0.05, 2.4 * side]], 0.07, 20)],
      ["rubber", tube([[9.85, 0.06, 1.75 * side], [9.85, 0.04, 2.45 * side]], 0.13, 8)],
      // Standar tengah yang terlipat.
      ["darkSteel", tube([[8.8, -0.45, 0.6 * side], [10.2, -1.25, 0.8 * side], [11, -1.35, 1.1 * side]], 0.09, 24)],
    ]).flat(),
  ];
}

/** Penutup rantai bagian atas. Bawahnya terbuka, jadi rantainya terlihat. */
function createChainGuard(): Item {
  const shape = roundedShape([[8.95, 1.02], [12.2, 1.24], [13.3, 0.9], [13.5, 0.4], [13.36, 0.36], [13.1, 0.74], [12.2, 1.04], [8.95, 0.8]], 0.08);
  return ["plastic", plate(shape, 0.72, 1.16, 0.03)];
}

/** Semua bagian motor bebek yang tidak ikut berputar, di luar sistem yang bisa dipelajari. */
export const BODYWORK = mergeByFinish([
  ...createFork({ rake: (26.5 / 180) * Math.PI, lower: 3.2, upper: 6, spread: 0.86 }),
  ["paint", createFender(2.86, 0.52, -0.02, 2.5)],
  ...createFront(),
  ...createHandlebar(),
  ...createRear(),
  ...createFrame(),
  ...createEngineCase(),
  ...createExhaust(),
  ...createFootControls(),
  createChainGuard(),
]);
