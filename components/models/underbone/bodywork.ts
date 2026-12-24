import {
  createControls,
  createFender,
  createFork,
  createIgnition,
  createMuffler,
  createNumberPlate,
  createPeg,
  createShockAbsorber,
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
} from "@/components/models/motorcycle/shapes";
import { around, hexagon, plate, roundedShape, tube, turned } from "@/components/viewer/geometry";

// BELUM DIVERIFIKASI: bentuk umum motor bebek. Ukurannya mengikuti foto motor bebek 125 cc,
// bukan salinan satu merek. Rantai dan pedal gigi ada di sisi kiri, kopling dan knalpot di sisi kanan.

export const WHEELBASE = 12.4;
export const REAR_AXLE_Y = 0.04;
/** Ban 17 inci lebih besar dan lebih ramping daripada ban motor matic. */
export const FRONT_WHEEL_SCALE = [1.12, 1.12, 0.8] as const;
export const REAR_WHEEL_SCALE = [1.135, 1.135, 0.92] as const;

export const CRANK: Point = { x: 6.7, y: 0.3 };
/** Poros masuk transmisi, tempat kopling sekunder. */
export const MAIN_SHAFT: Point = { x: 7.62, y: 0.5 };
/** Poros keluar transmisi, tempat gir depan. */
export const OUTPUT_SHAFT: Point = { x: 8.42, y: 0.34 };
export const CHAIN_Z = 0.95;
/** Kemiringan silinder ke depan, dalam radian. Hampir mendatar. */
export const CYLINDER_TILT = Math.PI / 2 - 0.12;

/** Pelek palang lima. Tengah tiap palangnya cekung. */
function createSpokes(): Item[] {
  const spoke = roundedShape([[0.24, -0.27], [0.7, -0.19], [1.7, -0.15], [1.7, 0.15], [0.7, 0.19], [0.24, 0.27]], 0.05);
  const hollow = roundedShape([[0.52, -0.13], [1.6, -0.08], [1.6, 0.08], [0.52, 0.13]], 0.05);
  spoke.holes.push(hollow);
  return Array.from({ length: 5 }, (_, i): Item[] => {
    const turn = (i / 5) * Math.PI * 2 + 0.3;
    return [
      ["graphite", plate(spoke, -0.16, 0.16, 0.05).rotateZ(turn)],
      ["graphite", plate(hollow, -0.05, 0.05, 0.01).rotateZ(turn)],
    ];
  }).flat();
}

export const WHEEL = createWheel(createSpokes(), "graphite");

/** Spatbor depan berparuh. Sisi belakangnya turun menutup pangkal garpu. */
const FENDER = centredPanel(
  [
    [[-2.1, 2.79, 0], [-2.08, 2.78, 0.08], [-2.02, 2.74, 0.16]],
    [[-1.5, 3.26, 0], [-1.46, 3.19, 0.32], [-1.36, 2.93, 0.46]],
    [[-0.8, 3.57, 0], [-0.74, 3.46, 0.44], [-0.66, 3.04, 0.6]],
    [[-0.2, 3.76, 0], [-0.14, 3.61, 0.52], [-0.04, 3.08, 0.7]],
    [[0.4, 3.9, 0], [0.44, 3.7, 0.6], [0.52, 2.98, 0.94]],
    [[0.95, 3.88, 0], [0.98, 3.62, 0.68], [0.96, 2.3, 1.2]],
    [[1.32, 3.8, 0], [1.34, 3.52, 0.7], [1.32, 2.12, 1.25]],
    [[1.9, 3.48, 0], [1.92, 3.18, 0.76], [1.7, 2.46, 1.24]],
  ],
  { soft: 0.08, creases: [5] },
);

/** Penutup tameng di tengah, dari hidung sampai pangkal setang. */
const COWL_TOP = centredPanel(
  [
    [[0.48, 4.2, 0], [0.5, 4.2, 0.1], [0.52, 4.2, 0.22]],
    [[0.78, 4.72, 0], [0.86, 4.7, 0.34], [0.8, 4.5, 0.62]],
    [[1.22, 5.2, 0], [1.32, 5.18, 0.56], [1.28, 4.86, 1]],
    [[1.8, 5.62, 0], [1.9, 5.62, 0.76], [1.9, 5.14, 1.32]],
    [[2.4, 5.96, 0], [2.48, 5.98, 0.9], [2.54, 5.38, 1.52]],
    [[2.95, 6.16, 0], [3.02, 6.18, 0.94], [3.06, 5.64, 1.54]],
    [[3.42, 6.04, 0], [3.44, 6.05, 0.86], [3.62, 5.78, 1.42]],
  ],
  { soft: 0.06 },
);

/** Lis gelap di tengah tameng, meruncing ke hidung. */
const COWL_ACCENT = centredPanel(
  [
    [[0.86, 4.94, 0], [0.9, 4.93, 0.06], [0.94, 4.9, 0.12]],
    [[1.5, 5.52, 0], [1.54, 5.48, 0.26], [1.56, 5.38, 0.4]],
    [[2.3, 6.04, 0], [2.34, 6, 0.36], [2.36, 5.9, 0.58]],
    [[2.9, 6.28, 0], [2.92, 6.25, 0.42], [2.94, 6.14, 0.66]],
  ],
  { soft: 0.1 },
);

/** Lampu sein dan lampu kota yang tertanam di tameng. */
const SIDE_LAMP = panel(
  [
    [[0.5, 4.17, 0.24], [0.48, 4.11, 0.26], [0.54, 4.05, 0.24]],
    [[0.82, 4.46, 0.64], [0.8, 4.28, 0.72], [0.96, 4.08, 0.74]],
    [[1.3, 4.82, 1.02], [1.3, 4.56, 1.12], [1.4, 4.3, 1.16]],
    [[1.92, 5.1, 1.34], [1.9, 4.86, 1.44], [1.92, 4.58, 1.48]],
    [[2.5, 5.32, 1.54], [2.46, 5.08, 1.6], [2.4, 4.84, 1.62]],
  ],
  { soft: 0.15 },
);

/** Pinggiran tameng di bawah lampu, naik sampai ke pangkal setang. */
const COWL_SIDE = panel(
  [
    [[0.54, 4.03, 0.26], [0.58, 3.98, 0.3], [0.7, 3.95, 0.24]],
    [[0.98, 4.06, 0.76], [1, 3.99, 0.82], [1.06, 3.92, 0.76]],
    [[1.42, 4.28, 1.18], [1.46, 4.18, 1.26], [1.5, 4.06, 1.24]],
    [[1.94, 4.56, 1.5], [2, 4.42, 1.6], [2.1, 4.26, 1.56]],
    [[2.44, 4.84, 1.64], [2.5, 4.66, 1.7], [2.46, 4.46, 1.64]],
    [[2.62, 5.36, 1.58], [2.8, 5.12, 1.68], [2.92, 4.86, 1.62]],
    [[3.1, 5.62, 1.56], [3.2, 5.44, 1.62], [3.24, 5.22, 1.56]],
    [[3.64, 5.76, 1.44], [3.64, 5.66, 1.46], [3.62, 5.54, 1.44]],
  ],
  { soft: 0.06, creases: [4] },
);

/** Bagian atas sayap pelindung kaki yang dicat. */
const WING = panel(
  [
    [[1.06, 3.98, 0.9], [1.08, 3.94, 0.94], [1.14, 3.88, 0.9]],
    [[1.6, 4.22, 1.42], [1.66, 3.96, 1.53], [1.72, 3.54, 1.44]],
    [[2.2, 4.34, 1.64], [2.28, 3.92, 1.77], [2.32, 3.14, 1.56]],
    [[2.86, 4.02, 1.72], [2.94, 3.56, 1.8], [2.98, 2.76, 1.58]],
    [[3.32, 3.28, 1.68], [3.42, 2.98, 1.71], [3.5, 2.46, 1.54]],
    [[3.98, 2.36, 1.54], [3.96, 2.3, 1.55], [3.92, 2.22, 1.5]],
  ],
  { soft: 0.06, creases: [2] },
);

/** Bilah gelap yang menyambung sayap sampai ujung bawah, ditulis dari tepi depan ke tepi belakang. */
const BLADE = panel(
  [
    [[1.2, 3.82, 0.86], [1.88, 3.22, 1.32], [2.5, 2.6, 1.36], [3.1, 1.95, 1.3], [3.62, 1.45, 1.2], [3.76, 0.9, 1.12], [3.7, 0, 0.98], [3.44, -1.06, 0.8]],
    [[1.24, 3.83, 0.92], [1.98, 3.28, 1.43], [2.74, 2.66, 1.5], [3.4, 2.02, 1.46], [3.86, 1.5, 1.38], [3.98, 1, 1.3], [3.9, 0.06, 1.12], [3.54, -1.07, 0.86]],
    [[1.3, 3.84, 0.96], [2.16, 3.2, 1.5], [3.1, 2.68, 1.56], [3.78, 2.18, 1.52], [4.24, 1.56, 1.46], [4.28, 1.1, 1.4], [4.12, 0.16, 1.18], [3.66, -1.07, 0.88]],
    [[1.36, 3.82, 0.94], [2.3, 3.14, 1.48], [3.48, 2.44, 1.54], [4.06, 2.2, 1.5], [4.5, 1.6, 1.44], [4.5, 1.16, 1.38], [4.32, 0.26, 1.16], [3.84, -1.04, 0.86]],
  ],
  { soft: 1, creases: [1, 2] },
);

/** Penutup bawah di depan mesin. Lipatannya menyebar dari ujung bawah. */
const LOWER_COWL = panel(
  [
    [[4.46, 1.62, 1.4], [4.24, 0.4, 1.18], [3.8, -1.02, 0.84]],
    [[4.8, 1.62, 1.5], [4.52, 0.36, 1.3], [3.98, -1.01, 0.92]],
    [[5.14, 1.6, 1.46], [4.88, 0.3, 1.28], [4.32, -0.92, 0.94]],
    [[5.46, 1.56, 1.5], [5.2, 0.2, 1.34], [4.92, -0.8, 1.04]],
    [[5.62, 1.4, 1.44], [5.36, 0.1, 1.26], [5.6, -0.68, 1.02]],
  ],
  { soft: 0.2, creases: [1, 2, 3] },
);

/** Penutup setang dan punggung tameng yang menghadap pengendara, ditulis dari atas ke bawah. */
const COLUMN = centredPanel(
  [
    [[4.86, 7.02, 0], [4.8, 7.02, 0.38], [4.3, 6.98, 0.58], [3.6, 6.9, 0.58]],
    [[4.42, 6, 0], [4.38, 6, 0.48], [3.94, 6, 0.86], [3.3, 5.96, 0.94]],
    [[4.13, 5.3, 0], [4.09, 5.3, 0.62], [3.72, 5.3, 1.2], [3.1, 5.2, 1.5]],
    [[3.86, 4.56, 0], [3.84, 4.56, 0.72], [3.5, 4.5, 1.34], [2.5, 4.46, 1.6]],
    [[3.92, 4.34, 0], [3.9, 4.3, 0.62], [3.4, 3.98, 1.28], [2.86, 3.5, 1.54]],
  ],
  { soft: 0.1 },
);

/** Punggung rangka tengah, dari balik tameng sampai ke bawah jok. */
const TUNNEL = centredPanel(
  [
    [[3.84, 4.6, 0], [3.84, 4.56, 0.66], [3.3, 4.2, 1.34], [2.96, 3.7, 1.62]],
    [[4.5, 3.64, 0], [4.48, 3.58, 0.64], [4.24, 3.16, 1.14], [3.94, 2.3, 1.5]],
    [[5, 3.04, 0], [4.98, 2.98, 0.62], [4.8, 2.56, 1.06], [4.56, 1.6, 1.42]],
    [[5.6, 2.6, 0], [5.6, 2.54, 0.62], [5.52, 2.16, 1.04], [5.4, 1.46, 1.36]],
    [[6.2, 2.38, 0], [6.2, 2.32, 0.64], [6.2, 1.98, 1.06], [6.16, 1.4, 1.3]],
    [[6.7, 2.42, 0], [6.7, 2.36, 0.68], [6.8, 2.14, 1.12], [6.9, 1.6, 1.34]],
    [[7.12, 2.78, 0], [7.12, 2.74, 0.74], [7.34, 2.56, 1.22], [7.6, 2.2, 1.44]],
  ],
  { soft: 0.1 },
);

/** Badan di bawah jok, ditulis dari bawah ke atas. */
const UNDER_SEAT = centredPanel(
  [
    [[7.12, 2.7, 0], [7.14, 2.7, 0.76], [7.5, 2.7, 1.24], [9, 3.1, 1.54]],
    [[7.06, 3.3, 0], [7.08, 3.3, 0.76], [7.46, 3.3, 1.22], [9.4, 3.6, 1.54]],
    [[6.98, 4.14, 0], [7, 4.14, 0.74], [7.4, 4.12, 1.12], [10, 4.3, 1.44]],
  ],
  { soft: 0.12 },
);

const SEAT = centredPanel(
  [
    [[6.78, 4.2, 0], [6.8, 4.2, 0.44], [6.84, 4.12, 0.72], [6.92, 3.98, 0.8]],
    [[6.96, 4.56, 0], [6.98, 4.55, 0.62], [6.98, 4.28, 0.98], [7.02, 3.88, 1]],
    [[7.4, 4.86, 0], [7.4, 4.86, 0.8], [7.4, 4.48, 1.18], [7.4, 3.87, 1.18]],
    [[8.4, 4.87, 0], [8.4, 4.89, 1], [8.4, 4.56, 1.4], [8.4, 3.9, 1.38]],
    [[9.5, 4.93, 0], [9.5, 4.96, 1.1], [9.5, 4.66, 1.5], [9.5, 4, 1.5]],
    [[10.4, 5.09, 0], [10.4, 5.12, 1.08], [10.4, 4.84, 1.46], [10.4, 4.2, 1.48]],
    [[11.1, 5.32, 0], [11.1, 5.34, 1.02], [11.1, 5.08, 1.38], [11.1, 4.44, 1.42]],
    [[12.2, 5.5, 0], [12.2, 5.51, 0.9], [12.2, 5.28, 1.24], [12.2, 4.74, 1.3]],
    [[13.4, 5.6, 0], [13.4, 5.59, 0.72], [13.4, 5.42, 1.02], [13.4, 5.06, 1.08]],
    [[13.9, 5.6, 0], [13.9, 5.58, 0.52], [13.9, 5.46, 0.8], [13.9, 5.22, 0.86]],
  ],
  { soft: 0.5 },
);

/** Panel samping yang dicat, naik terus sampai ke buntut. */
const SIDE_UPPER = panel(
  [
    [[5.74, 1.62, 1.32], [5.74, 1.57, 1.34], [5.82, 1.5, 1.32]],
    [[6.8, 2.32, 1.44], [6.86, 1.94, 1.62], [6.9, 1.4, 1.5]],
    [[8, 2.94, 1.52], [8.1, 2.46, 1.76], [8.2, 1.74, 1.62]],
    [[9, 3.38, 1.54], [9.1, 2.94, 1.82], [9.2, 2.34, 1.68]],
    [[10, 3.78, 1.54], [10.1, 3.4, 1.84], [10.2, 2.92, 1.72]],
    [[11.2, 4.16, 1.5], [11.3, 3.88, 1.77], [11.3, 3.52, 1.68]],
    [[12.7, 4.6, 1.36], [12.7, 4.44, 1.55], [12.6, 4.16, 1.52]],
    [[13.56, 4.7, 1.14], [13.54, 4.6, 1.22], [13.42, 4.46, 1.22]],
  ],
  { soft: 0.06 },
);

const SIDE_LOWER = panel(
  [
    [[6.3, 1.36, 1.42], [6.34, 1.26, 1.44], [6.42, 1.14, 1.38]],
    [[8, 1.68, 1.6], [7.9, 1.6, 1.62], [7.8, 1.34, 1.48]],
    [[9.2, 2.3, 1.67], [9.2, 1.96, 1.72], [9.3, 1.4, 1.46]],
    [[10.2, 2.88, 1.71], [10.2, 2.5, 1.75], [10, 1.82, 1.48]],
    [[11.3, 3.48, 1.67], [11.4, 3.08, 1.69], [11.3, 2.58, 1.44]],
    [[12.6, 4.12, 1.5], [12.8, 3.8, 1.5], [12.8, 3.42, 1.28]],
    [[13.4, 4.42, 1.21], [13.6, 4.04, 1.18], [13.6, 3.5, 0.98]],
    [[13.96, 4.5, 1], [14.2, 4.18, 0.94], [14.3, 3.88, 0.76]],
  ],
  { soft: 0.1 },
);

const TAIL_TOP = centredPanel(
  [
    [[13.2, 5.26, 0], [13.2, 5.26, 0.66], [13.2, 4.74, 1.2]],
    [[14.2, 5.3, 0], [14.2, 5.3, 0.62], [14.16, 5, 1.03]],
    [[15, 5.38, 0], [15, 5.38, 0.5], [14.84, 5.17, 0.8]],
    [[15.56, 5.42, 0], [15.56, 5.42, 0.28], [15.36, 5.28, 0.56]],
  ],
  { soft: 0.1 },
);

/** Lampu belakang, ditulis dari atas ke bawah. */
const TAIL_LAMP = centredPanel(
  [
    [[15.54, 5.38, 0], [15.5, 5.38, 0.3], [15.3, 5.27, 0.54]],
    [[15.36, 4.94, 0], [15.28, 4.94, 0.54], [14.96, 4.8, 0.64]],
    [[14.98, 4.42, 0], [14.92, 4.42, 0.56], [14.6, 4.42, 0.76]],
    [[14.54, 4.06, 0], [14.48, 4.06, 0.5], [14.2, 4.1, 0.76]],
  ],
  { soft: 0.2 },
);

/** Sein belakang di samping lampu rem. */
const TAIL_SIGNAL = panel(
  [
    [[13.58, 4.68, 1.17], [13.56, 4.62, 1.2], [13.6, 4.55, 1.18]],
    [[14.18, 4.98, 1.03], [14.2, 4.76, 1.13], [14.2, 4.42, 1.04]],
    [[14.8, 5.15, 0.82], [14.74, 4.88, 0.94], [14.62, 4.48, 0.86]],
    [[15.32, 5.26, 0.58], [15.14, 5, 0.7], [14.94, 4.68, 0.68]],
  ],
  { soft: 0.1 },
);

/** Behel yang melingkari buntut. Ditulis dari sisi kiri sampai garis tengah. */
const RAIL = block(
  [
    [[12.46, 4.52, 1.34], [12.46, 4.5, 1.62], [12.56, 4.24, 1.62], [12.56, 4.26, 1.34]],
    [[13.3, 5.06, 1.26], [13.3, 5.03, 1.56], [13.42, 4.8, 1.56], [13.42, 4.84, 1.26]],
    [[14.08, 5.52, 0.98], [14.18, 5.49, 1.24], [14.22, 5.29, 1.24], [14.14, 5.34, 0.98]],
    [[14.66, 5.86, 0.42], [14.86, 5.84, 0.56], [14.9, 5.68, 0.56], [14.72, 5.7, 0.42]],
    [[14.78, 5.94, 0], [15.02, 5.94, 0], [15.04, 5.8, 0], [14.82, 5.8, 0]],
  ],
  0.06,
);

/** Ekor spatbor belakang yang menjulur di atas ban, ditulis dari atas ke bawah. */
const MUDGUARD = centredPanel(
  [
    [[14.3, 4.12, 0], [14.26, 4.12, 0.56], [13.7, 3.56, 1]],
    [[14.94, 3.04, 0], [14.9, 3.04, 0.56], [14.36, 2.86, 0.92]],
    [[15.42, 2.34, 0], [15.38, 2.34, 0.48], [14.94, 2.2, 0.78]],
    [[15.92, 1.74, 0], [15.89, 1.74, 0.38], [15.56, 1.62, 0.62]],
    [[16.4, 1.26, 0], [16.38, 1.26, 0.24], [16.2, 1.2, 0.42]],
  ],
  { soft: 0.1 },
);

/** Lampu utama di setang, ditulis dari bawah ke atas. Tepi atasnya membentuk huruf V. */
const HEADLAMP = centredPanel(
  [
    [[2.5, 6.46, 0], [2.52, 6.48, 0.34], [2.66, 6.6, 0.6]],
    [[2.2, 6.76, 0], [2.24, 6.8, 0.52], [2.5, 6.92, 0.94]],
    [[2.2, 7.06, 0], [2.26, 7.12, 0.6], [2.68, 7.3, 1.1]],
    [[2.36, 7.32, 0], [2.46, 7.42, 0.52], [2.98, 7.68, 1.08]],
  ],
  { soft: 0.25 },
);

const VISOR = centredPanel(
  [
    [[2.32, 7.36, 0], [2.44, 7.46, 0.5], [2.94, 7.72, 1.04]],
    [[2.76, 7.84, 0], [2.86, 7.83, 0.56], [3.16, 7.87, 1.04]],
    [[3.4, 8.24, 0], [3.44, 8.22, 0.6], [3.54, 8.06, 1.02]],
    [[3.94, 8.48, 0], [3.95, 8.46, 0.58], [3.96, 8.24, 0.96]],
    [[4.08, 8.42, 0], [4.09, 8.4, 0.54], [4.1, 8.2, 0.9]],
  ],
  { soft: 0.06 },
);

/** Lengan penutup setang di samping lampu. */
const COWL_ARM = panel(
  [
    [[2.52, 6.94, 0.94], [2.52, 6.86, 0.98], [2.64, 6.62, 0.6]],
    [[2.96, 7.68, 1.08], [2.92, 7.2, 1.42], [3, 6.66, 0.74]],
    [[3.5, 7.92, 1.08], [3.48, 7.5, 1.82], [3.6, 6.6, 0.86]],
    [[4.1, 7.96, 1.06], [4.12, 7.6, 1.92], [4.1, 6.62, 0.86]],
    [[4.7, 7.76, 0.94], [4.72, 7.46, 1.74], [4.62, 6.78, 0.7]],
  ],
  { soft: 0.08 },
);

const METER = centredPanel(
  [
    [[4.02, 8.36, 0], [4.04, 8.34, 0.62], [4.06, 8.18, 0.9]],
    [[4.36, 8.12, 0], [4.36, 8.1, 0.74], [4.36, 7.94, 1.02]],
    [[4.76, 7.74, 0], [4.76, 7.72, 0.62], [4.72, 7.64, 0.94]],
    [[4.88, 7.04, 0], [4.86, 7.04, 0.4], [4.66, 6.98, 0.66]],
  ],
  { soft: 0.1 },
);

function createBody(): Item[] {
  return [
    ["paint", FENDER.solid],
    ["paint", COWL_TOP.solid],
    ["graphite", COWL_ACCENT.solid],
    ["plastic", COLUMN.solid],
    ["plastic", TUNNEL.solid],
    ["plastic", UNDER_SEAT.solid],
    ["seat", SEAT.solid],
    ["graphite", TAIL_TOP.solid],
    ["glass", TAIL_LAMP.solid],
    ["plastic", MUDGUARD.solid],
    ["glass", HEADLAMP.solid],
    ["paint", VISOR.solid],
    ["plastic", METER.solid],
    // Sepatbor dalam di belakang roda depan.
    ["plastic", plate(roundedShape([[1.9, 2.7], [2.5, 2.76], [3.1, 1.9], [3.34, 0.9], [3.34, 0], [3.18, -0.9], [3.06, -0.3], [2.98, 0.6], [2.6, 1.6]], 0.08), -0.5, 0.5, 0.04)],
    ["plastic", createFender(2.96, 0.5, 0.95, 2.2).translate(WHEELBASE, REAR_AXLE_Y, 0)],
    ...paired([
      ["glass", SIDE_LAMP.solid],
      ["paint", COWL_SIDE.solid],
      ["paint", WING.solid],
      ["graphite", BLADE.solid],
      ["plastic", LOWER_COWL.solid],
      ["paint", SIDE_UPPER.solid],
      ["plastic", SIDE_LOWER.solid],
      ["lens", TAIL_SIGNAL.solid],
      ["graphite", COWL_ARM.solid],
      ["graphite", RAIL],
    ]),
  ];
}

/** Lampu utama, lampu di tameng, dan aksen dua warna. */
function createFrontDetails(): Item[] {
  return [
    // Isi gelap di balik tameng, supaya cahaya tidak menembus celah antar panel.
    [
      "plastic",
      block([
        [[0.9, 4.5, 0.4], [0.9, 4.5, -0.4], [0.9, 4.06, -0.5], [0.9, 4.06, 0.5]],
        [[2, 5, 1], [2, 5, -1], [1.9, 3.8, -1.3], [1.9, 3.8, 1.3]],
        [[3.3, 5.5, 1.1], [3.3, 5.5, -1.1], [3, 3.6, -1.5], [3, 3.6, 1.5]],
      ]),
    ],
    [
      "plastic",
      block([
        [[2.8, 7.3, 0.7], [2.8, 7.3, -0.7], [2.8, 6.6, -0.6], [2.8, 6.6, 0.6]],
        [[4.6, 7.6, 0.9], [4.6, 7.6, -0.9], [4.5, 6.8, -0.7], [4.5, 6.8, 0.7]],
      ]),
    ],
    ["steel", box(0.05, 0.05, 0.9, 0.02).translate(1.5, 5.36, 0)],
    ...paired([
      ["lens", HEADLAMP.patch([[0.5, 2.12, 0.5, 3.3], [1.1, 2.1, 1.1, 3.72], [1.8, 2.1, 1.8, 3.8], [2.5, 2.2, 2.5, 3.8]], 0.02)],
      ["glass", HEADLAMP.patch([[1.3, 2, 1.3, 3.84], [1.42, 2, 1.42, 3.84]], 0.03)],
      ["ceramic", HEADLAMP.patch([[2.68, 2.3, 2.8, 2.3], [2.68, 3, 2.8, 3], [2.68, 3.7, 2.8, 3.7]], 0.025)],
      ["ceramic", SIDE_LAMP.patch([[0.6, 0.2, 0.6, 0.44], [1.6, 0.16, 1.6, 0.36], [2.6, 0.16, 2.6, 0.36], [3.72, 0.2, 3.72, 0.42]], 0.02)],
      ["lens", SIDE_LAMP.patch([[0.8, 0.74, 0.9, 1.7], [1.7, 0.66, 1.8, 1.8], [2.7, 0.64, 2.8, 1.8], [3.6, 0.68, 3.66, 1.6]], 0.02)],
      ["glass", SIDE_LAMP.patch([[2.1, 0.6, 2.2, 1.86], [2.18, 0.6, 2.28, 1.86]], 0.028)],
      ["graphite", WING.patch([[0.7, 1.24, 0.74, 1.6], [2, 1.2, 2, 1.7], [3.2, 1.24, 3.2, 1.72], [4.5, 1.3, 4.5, 1.6]], 0.015)],
      ["ceramic", WING.patch([[0.9, 1.72, 0.92, 1.8], [2, 1.78, 2, 1.88], [3.2, 1.8, 3.2, 1.88], [4.4, 1.7, 4.4, 1.76]], 0.015)],
      ["graphite", FENDER.patch([[2, 3.36, 2, 3.5], [3, 3.32, 3, 3.56], [4, 3.3, 4, 3.6], [4.8, 3.3, 4.8, 3.56]], 0.015)],
      ["darkSteel", LOWER_COWL.mount(hexagon(0.06, 0, 0.03), [3.3, 1.5], 0.005)],
      ["darkSteel", BLADE.mount(hexagon(0.05, 0, 0.03), [1.5, 5.6], 0.005)],
    ]),
  ];
}

function createHandlebarDetails(): Item[] {
  return [
    ["glass", METER.patch([[0.2, 1.24, 0.2, 2.76], [0.9, 1.12, 0.9, 2.88], [1.7, 1.24, 1.7, 2.76]], 0.02)],
    // Jarum dan angka spidometer.
    ["ceramic", METER.patch([[0.44, 1.5, 0.5, 1.5], [0.36, 2, 0.42, 2], [0.44, 2.5, 0.5, 2.5]], 0.028)],
    ["ceramic", METER.patch([[1.1, 1.76, 1.36, 1.76], [1.1, 2, 1.36, 2], [1.1, 2.24, 1.36, 2.24]], 0.028)],
    ...moved(createIgnition(), (shape) => COLUMN.mount(shape, [1.7, 2], 0)),
    ["steel", tube([[3.86, 4.92, -0.14], [4.16, 4.8, -0.12], [4.26, 4.96, 0], [4.16, 4.8, 0.12], [3.86, 4.92, 0.14]], 0.045, 20)],
    // Selang rem depan.
    ["rubber", tube([[4.2, 7.4, -1.3], [3.8, 6.7, -0.9], [2.9, 5.6, -0.6], [2.2, 3.6, 0.5], [1.9, 2.4, 0.96], [1.76, 1.2, 1], [1.62, 0.2, 0.9], [1.5, -0.35, 0.8]], 0.05, 56)],
    ...paired([
      ["rubber", tube([[4.4, 7.2, 1.6], [4.1, 6.7, 1], [3.9, 6.3, 0.5]], 0.045, 20)],
      ["rubber", COLUMN.seam([[0.2, 5.2], [1, 5.3], [2, 5.4], [2.9, 5.5]], 0.016)],
    ]),
  ];
}

function createRearDetails(): Item[] {
  return [
    ["rubber", SEAT.seam([[5.5, 0.4], [5.6, 1.2], [5.64, 2], [5.66, 3], [5.64, 4], [5.6, 4.8], [5.5, 5.6]], 0.018)],
    ["lens", TAIL_LAMP.patch([[0.5, 1.2, 0.5, 2.8], [1, 1.1, 1, 2.9], [1.6, 1.1, 1.6, 2.9], [2.2, 1.16, 2.2, 2.84]], 0.02)],
    ["glass", TAIL_LAMP.patch([[1.24, 1.02, 1.24, 2.98], [1.34, 1.02, 1.34, 2.98]], 0.03)],
    ...moved(createNumberPlate(), (shape) => shape.rotateZ(0.6).translate(15.02, 3.3, 0)),
    ["plastic", box(0.36, 0.12, 0.7, 0.05).rotateZ(-0.3).translate(14.62, 4, 0)],
    ["glass", box(0.05, 0.24, 0.5, 0.05).rotateZ(0.7).translate(15.7, 2.06, 0)],
    ...paired([
      ["rubber", SEAT.seam([[0.6, 4.5], [1.5, 4.56], [2.5, 4.56], [3.5, 4.56], [4.5, 4.56], [5.5, 4.56], [6.5, 4.5], [7.5, 4.5], [8.4, 4.5]], 0.018)],
      // Lis yang memanjang di panel samping.
      ["graphite", SIDE_UPPER.patch([[0.7, 1.16, 0.7, 1.4], [2, 1.12, 2, 1.62], [3.4, 1.1, 3.4, 1.66], [5, 1.1, 5, 1.6], [6.4, 1.14, 6.4, 1.36]], 0.015)],
      ["ceramic", SIDE_UPPER.patch([[1.2, 1.7, 1.2, 1.76], [2.6, 1.76, 2.6, 1.86], [4, 1.76, 4, 1.86], [5.6, 1.7, 5.6, 1.76]], 0.015)],
      ["rubber", UNDER_SEAT.seam([[0.1, 5.3], [0.8, 5.5], [1.4, 5.6], [1.9, 5.5]], 0.016)],
      ["darkSteel", turned([[0, 0], [0.1, 0], [0.1, 0.03], [0, 0.03]], 20).translate(7.66, 1.66, 1.62)],
      ["darkSteel", SIDE_LOWER.mount(hexagon(0.06, 0, 0.03), [3.2, 1.4], 0.005)],
      ["steel", hexagon(0.06, 0, 0.05).translate(12.62, 4.46, 1.61)],
    ]),
  ];
}

function createFrame(): Item[] {
  const armRow = (x: number, y: number, z: number) => [[x, y + 0.2, z - 0.1], [x, y + 0.2, z + 0.1], [x, y - 0.2, z + 0.1], [x, y - 0.2, z - 0.1]] as [number, number, number][];
  return [
    ["darkSteel", tube([[2.75, 5.5, 0], [3.5, 6.9, 0]], 0.28)],
    ["darkSteel", tube([[3.1, 5.5, 0], [4.5, 3.4, 0], [6.2, 2.1, 0], [8.2, 2, 0], [8.95, 0.6, 0]], 0.2, 48)],
    ...paired([
      ["darkSteel", tube([[6.6, 2.1, 0.45], [8.6, 2.9, 0.8], [11.3, 3.9, 0.9], [13.8, 4.8, 0.5]], 0.12, 40)],
      ["darkSteel", plate(roundedShape([[8.4, 1.5], [8.8, 1.5], [9.25, 0.7], [9.1, -0.3], [8.7, -0.3], [8.5, 0.8]], 0.2), 0.55, 0.65, 0.02)],
      // Lengan ayun pipih. Ujungnya di luar gir, supaya rantai punya tempat.
      ["graphite", block([armRow(8.8, 0.55, 0.6), armRow(10.2, 0.36, 0.78), armRow(11.2, 0.2, 1.08), armRow(12.1, 0.06, 1.24), armRow(13.1, 0.03, 1.26)], 0.04)],
      ["steel", turned([[0, 0], [0.22, 0], [0.22, 0.05], [0, 0.05]], 24).translate(WHEELBASE, REAR_AXLE_Y, 1.34)],
      ["steel", hexagon(0.15, -0.08, 0.08).translate(WHEELBASE, REAR_AXLE_Y, 1.46)],
      ["steel", hexagon(0.06, -0.14, 0.14).rotateY(Math.PI / 2).translate(WHEELBASE + 0.74, REAR_AXLE_Y, 1.26)],
      // Lempeng aluminium penahan injakan kaki pembonceng.
      [
        "steel",
        plate(roundedShape([[8.86, 1.4], [9.7, 1.34], [10.86, 1.12], [10.8, 0.84], [9.96, 0.62], [9.46, 0.24], [9.3, -0.36], [9.08, -0.92], [8.76, -0.92], [8.84, -0.3], [9.02, 0.4]], 0.14), 1.16, 1.3, 0.04),
      ],
      ["steel", hexagon(0.13, 1.28, 1.38).translate(9.08, 0.55, 0)],
      ["darkSteel", box(0.34, 0.3, 0.3, 0.1).translate(10.62, 0.98, 1.4)],
      ...createPeg([10.62, 0.98, 1.5], 0.7, 1),
      ...moved(createShockAbsorber(), (shape) => shape.scale(0.92, 0.83, 0.92).rotateZ(0.39).translate(11.9, 1.63, 1.32)),
    ]),
  ];
}

/** Mesin tidur: silindernya hampir mendatar. Silinder dan kepalanya digambar oleh model mesin. */
function createEngineCase(): Item[] {
  const crankcase = roundedShape([[5.72, -0.1], [5.86, 0.86], [6.6, 1.2], [7.9, 1.36], [8.9, 1.1], [9.1, 0.3], [8.7, -0.46], [7.5, -0.76], [6.3, -0.74]], 0.24);
  return [
    ["darkSteel", plate(crankcase, -0.9, 0.9, 0.14)],
    // Tutup kepala silinder.
    ["castMetal", box(0.88, 0.5, 1.06, 0.14).rotateZ(CYLINDER_TILT).translate(4.86, 0.52, 0)],
    // Sisi kiri: rumah magnet yang bulat dan tutup gir depan.
    [
      "graphite",
      turned([[0.88, 0.8], [0.88, 1.12], [0.82, 1.2], [0.7, 1.22], [0.64, 1.31], [0.54, 1.31], [0.48, 1.25], [0.26, 1.25], [0.22, 1.3], [0, 1.3]], 56).translate(CRANK.x, CRANK.y, 0),
    ],
    ["graphite", plate(cover({ x: 8.02, y: 0.36 }, OUTPUT_SHAFT, 0.6, 0.66), 0.86, 1.34, 0.07, 28)],
    // Sisi kanan: tutup kopling yang melebar ke dua poros.
    ["graphite", plate(cover(CRANK, MAIN_SHAFT, 0.84, 0.94), -1.62, -0.8, 0.1, 28)],
  ];
}

function createEngineDetails(): Item[] {
  return [
    // Rusuk dan baut di rumah magnet.
    ...around(12).map((angle): Item => ["graphite", box(0.13, 0.045, 0.08, 0.015).translate(0.76, 0, 1.22).rotateZ(angle).translate(CRANK.x, CRANK.y, 0)]),
    ["steel", hexagon(0.13, 1.28, 1.35).translate(CRANK.x, CRANK.y, 0)],
    ...bolts([[5.98, 0.94], [6.02, -0.34], [6.74, 1.24], [7.4, 0.86], [6.72, -0.62]], 0.86, 1.02, 0.08),
    ...bolts([[7.84, 0.82], [8.68, -0.14], [8.72, 0.82], [7.86, -0.1]], 1.32, 1.4, 0.07),
    // Sirip dan baut tutup kepala silinder.
    ...[-0.34, -0.17, 0, 0.17, 0.34].map((z): Item => ["castMetal", box(0.7, 0.62, 0.05, 0.1).rotateZ(CYLINDER_TILT).translate(4.86, 0.52, z)]),
    ["graphite", turned([[0, -0.6], [0.3, -0.6], [0.34, -0.55], [0.34, 0.55], [0.3, 0.6], [0, 0.6]], 32).translate(4.92, 0.52, 0)],
    ...paired([["steel", hexagon(0.13, 0.58, 0.68).translate(4.92, 0.52, 0)]]),
    // Kabel busi.
    ["rubber", tube([[5.05, 0.4, 0.6], [5.05, 0.5, 0.9], [5.4, 1.1, 0.86], [5.8, 1.7, 0.5]], 0.05, 24)],
    ["rubber", ellipsoid(0.12, 0.12, 0.2).translate(5.05, 0.4, 0.64)],
    // Tutup kopling, lubang oli, dan celah periksa.
    ["graphite", turned([[0, -1.73], [0.52, -1.73], [0.6, -1.67], [0.6, -1.6], [0, -1.6]], 48).translate(MAIN_SHAFT.x, MAIN_SHAFT.y, 0)],
    ["castMetal", turned([[0.3, -1.77], [0.38, -1.77], [0.38, -1.72], [0.3, -1.72]], 40).translate(MAIN_SHAFT.x, MAIN_SHAFT.y, 0)],
    ["darkSteel", turned([[0, -1.76], [0.18, -1.76], [0.2, -1.6], [0, -1.6]], 28).translate(6.5, 0.82, 0)],
    ...bolts([[5.98, 0.68], [6, -0.12], [6.66, -0.44], [7.5, -0.34], [8.42, 0.14], [8.4, 0.92], [7.6, 1.34], [6.9, 1.1]], -1.71, -1.6, 0.075),
    ["darkSteel", hexagon(0.13, -0.1, 0.1).rotateX(Math.PI / 2).translate(7.1, -0.78, 0.2)],
    // Saluran masuk dan badan throttle.
    ["darkSteel", tube([[5.35, 0.95, 0], [5.5, 1.3, 0], [6, 1.6, 0]], 0.18, 20)],
    ["steel", turned([[0, -0.4], [0.3, -0.4], [0.3, -0.3], [0.24, -0.26], [0.24, 0.26], [0.3, 0.3], [0.3, 0.4], [0, 0.4]], 28).rotateY(Math.PI / 2).translate(6.3, 1.66, 0)],
  ];
}

function createExhaust(): Item[] {
  return [
    ["darkSteel", tube([[5.2, -0.05, 0], [5.15, -0.6, -0.1], [5.7, -1.02, -0.6], [7.6, -1.18, -1.3], [9.56, -0.74, -1.72]], 0.15, 48)],
    ...createMuffler({ from: [9.36, -0.82, -1.7], to: [14.4, 1.12, -1.92], radius: 0.46 }),
    ["darkSteel", plate(roundedShape([[10.3, 1], [10.7, 1], [11.1, -0.1], [10.6, -0.2]], 0.12), -1.4, -1.32, 0.02)],
  ];
}

/** Pedal gigi depan-belakang di kiri. Pedal rem dan engkol kaki di kanan. */
function createFootControls(): Item[] {
  const pad = (x: number, y: number, z: number): Item => ["rubber", box(0.26, 0.2, 0.62, 0.08).translate(x, y, z)];
  return [
    ["steel", tube([[5.75, -0.22, 2.02], [6.6, -0.5, 1.5], [7.35, -0.52, 1.42], [8.1, -0.44, 1.5], [8.9, -0.14, 2.02]], 0.075, 40)],
    ["steel", turned([[0, 1.1], [0.16, 1.1], [0.16, 1.5], [0, 1.5]], 24).translate(7.35, -0.52, 0)],
    pad(5.72, -0.2, 2.2),
    pad(8.94, -0.12, 2.2),
    ["steel", tube([[7.6, -0.5, -1.5], [6.6, -0.62, -1.75], [5.8, -0.3, -2]], 0.075, 32)],
    pad(5.76, -0.24, -2.2),
    // Batang rem tromol, dari pedal sampai lengan rem.
    ["steel", tube([[7.7, -0.6, -1.2], [9.6, -0.62, -1.16], [11.9, -0.66, -0.98]], 0.04, 8)],
    ["steel", tube([[8.3, -0.1, -1.6], [8.7, 0.9, -1.72], [8.95, 1.45, -1.9]], 0.08, 24)],
    ["steel", turned([[0, -1.76], [0.18, -1.76], [0.18, -1.5], [0, -1.5]], 24).translate(8.3, -0.1, 0)],
    ["rubber", tube([[8.95, 1.45, -1.82], [8.98, 1.48, -2.5]], 0.11, 8)],
    ["darkSteel", tube([[7.35, -0.95, -1.9], [7.35, -0.95, 1.9]], 0.09, 8)],
    ...paired([
      ...createPeg([7.35, -0.95, 1.86], 0.92, 1),
      // Standar tengah yang terlipat.
      ["darkSteel", tube([[8.8, -0.6, 0.6], [10.2, -1.3, 0.8], [11, -1.4, 1.1]], 0.09, 24)],
    ]),
    ["darkSteel", tube([[10.1, -1.26, -0.78], [10.1, -1.26, 0.78]], 0.07, 4)],
    ["steel", tube([[8.9, -0.7, 0.4], [10, -1.06, 0.5]], 0.055, 8)],
    // Standar samping yang terlipat.
    ["darkSteel", tube([[7.6, -0.98, 1], [8.8, -1.3, 1.36], [9.9, -1.4, 1.5]], 0.085, 20)],
    ["darkSteel", box(0.42, 0.07, 0.28, 0.05).translate(10, -1.42, 1.54)],
  ];
}

/** Penutup rantai bagian atas. Bawahnya terbuka, jadi rantainya terlihat. */
function createChainGuard(): Item {
  const shape = roundedShape([[8.95, 1.02], [12.2, 1.24], [13.3, 0.9], [13.5, 0.4], [13.36, 0.36], [13.1, 0.74], [12.2, 1.04], [8.95, 0.8]], 0.08);
  return ["plastic", plate(shape, 0.72, 1.12, 0.03)];
}

/** Semua bagian motor bebek yang tidak ikut berputar, di luar sistem yang bisa dipelajari. */
export const BODYWORK = mergeByFinish([
  ...createFork({ rake: (26.5 / 180) * Math.PI, offset: 0.26, lower: 2.8, upper: 5.6, spread: 0.86, caliper: [1.46, 0, 0.72] }),
  ...createBody(),
  // Di gagang kiri tidak ada tuas, karena koplingnya otomatis.
  ...moved(createControls([-1]), (shape) => shape.translate(4.36, 7.24, 0)),
  ...createFrame(),
  ...createEngineCase(),
  ...createExhaust(),
  ...createFootControls(),
  createChainGuard(),
]);

/** Panel, lampu, kabel, dan baut di permukaan motor. */
export const DETAILS = mergeByFinish([
  ...createFrontDetails(),
  ...createHandlebarDetails(),
  ...createRearDetails(),
  ...createEngineDetails(),
]);
