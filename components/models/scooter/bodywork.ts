import { Path } from "three";
import {
  createAngularMuffler,
  createControls,
  createFender,
  createFork,
  createIgnition,
  createNumberPlate,
  createPeg,
  createShockAbsorber,
  createSignal,
  createVent,
  createWheel,
} from "@/components/models/motorcycle/fittings";
import { block, centredPanel, paired, panel } from "@/components/models/motorcycle/panel";
import { bolts, box, type Item, mergeByFinish, moved, WHEEL_RADIUS } from "@/components/models/motorcycle/shapes";
import { around, hexagon, plate, roundedShape, tube, turned } from "@/components/viewer/geometry";

// BELUM DIVERIFIKASI: bentuk umum motor matic. Ukurannya mengikuti foto beberapa motor matic 125 cc,
// bukan salinan satu merek. CVT ada di sisi kiri, di z positif.

export const WHEELBASE = 12.56;
export const REAR_AXLE_Y = 0.09;
export const REAR_WHEEL_SCALE = 1.036;
export const GROUND_Y = -WHEEL_RADIUS;
/** Poros engkol dan poros puli belakang CVT. */
export const CRANK_X = 8.95;
export const DRIVEN_X = 10.84;

/** Pelek palang lima. Tiap palang terbelah dua dan melebar ke arah pelek. */
function createSpokes(): Item[] {
  const spoke = roundedShape([[0.26, -0.17], [0.62, -0.2], [1.68, -0.46], [1.68, 0.46], [0.62, 0.2], [0.26, 0.17]], 0.05);
  spoke.holes.push(roundedShape([[0.66, -0.07], [0.66, 0.07], [1.58, 0.29], [1.58, -0.29]], 0.05));
  return Array.from({ length: 5 }, (_, i): Item => ["graphite", plate(spoke, -0.12, 0.12, 0.045).rotateZ((i / 5) * Math.PI * 2 + 0.3)]);
}

/** Dipakai untuk roda depan dan belakang. */
export const WHEEL = createWheel(createSpokes(), "graphite");

/** Topi tameng, dari ujung hidung sampai pangkal setang. */
const COWL_TOP = centredPanel(
  [
    [[-0.42, 5.05, 0], [-0.38, 5.02, 0.12], [-0.3, 4.95, 0.26]],
    [[0.02, 5.5, 0], [0.08, 5.47, 0.46], [0.2, 5.28, 0.78]],
    [[0.7, 5.96, 0], [0.78, 5.95, 0.86], [0.88, 5.7, 1.24]],
    [[1.6, 6.36, 0], [1.66, 6.42, 1.18], [1.66, 6.18, 1.64]],
    [[2.5, 6.58, 0], [2.54, 6.66, 1.42], [2.56, 6.44, 1.92]],
    [[3.06, 6.48, 0], [3.1, 6.54, 1.46], [3.12, 6.36, 1.98]],
  ],
  { soft: 0.1 },
);

/** Panel gelap di tengah topi tameng, meruncing ke hidung. */
const VISOR = centredPanel(
  [
    [[0.3, 5.76, 0], [0.34, 5.76, 0.08], [0.4, 5.74, 0.16]],
    [[1, 6.32, 0], [1.02, 6.28, 0.44], [1.05, 6.1, 0.64]],
    [[1.8, 6.84, 0], [1.85, 6.76, 0.72], [1.8, 6.46, 1]],
    [[2.36, 6.76, 0], [2.4, 6.72, 0.84], [2.42, 6.6, 1.16]],
  ],
  { soft: 0.1 },
);

/** Rumah lampu yang gelap. Kedua sisinya bertemu di garis hidung. */
const LAMP = panel(
  [
    [[-0.94, 4.32, 0], [-1, 4.2, 0], [-0.92, 4.08, 0]],
    [[-0.5, 4.88, 0.32], [-0.68, 4.38, 0.56], [-0.46, 3.86, 0.48]],
    [[0.08, 5.16, 0.78], [-0.08, 4.62, 1.12], [0.04, 4.02, 0.98]],
    [[0.76, 5.64, 1.2], [0.52, 5.2, 1.44], [0.62, 4.78, 1.5]],
    [[1.3, 6, 1.46], [1.16, 5.7, 1.64], [1.22, 5.48, 1.72]],
    [[1.82, 6.24, 1.68], [1.78, 6.18, 1.72], [1.76, 6.1, 1.76]],
  ],
  { soft: 0.3 },
);

/** Pipi di bawah lampu, yang naik menjadi lengan di samping setang. */
const CHEEK = panel(
  [
    [[-0.34, 3.86, 0.52], [-0.36, 3.8, 0.55], [-0.36, 3.74, 0.52]],
    [[0.1, 4.08, 1.02], [0.13, 3.98, 1.14], [0.22, 3.74, 1.18]],
    [[0.66, 4.84, 1.54], [0.74, 4.66, 1.72], [0.92, 4.2, 1.88]],
    [[1.24, 5.54, 1.76], [1.36, 5.36, 1.95], [1.62, 4.98, 2.08]],
    [[1.76, 6.14, 1.8], [1.92, 5.94, 2.02], [2.12, 5.5, 2.14]],
    [[2.54, 6.48, 1.94], [2.56, 6.26, 2.12], [2.52, 5.62, 2.16]],
    [[3.12, 6.4, 1.99], [3.08, 6.28, 2.07], [2.9, 5.98, 2.08]],
  ],
  { soft: 0, creases: [4] },
);

/** Sayap samping. Lipatan atasnya membentuk bidang kecil yang menghadap ke atas. */
const WING = panel(
  [
    [[0.2, 3.8, 1.22], [0.22, 3.77, 1.26], [0.24, 3.74, 1.27], [0.3, 3.7, 1.18]],
    [[0.94, 4.3, 1.9], [0.95, 4.2, 1.98], [0.98, 3.94, 2.05], [1, 3.5, 1.7]],
    [[1.6, 5.02, 2.08], [1.62, 4.86, 2.2], [1.66, 4.24, 2.32], [1.5, 2.7, 1.8]],
    [[2.12, 5.54, 2.08], [2.1, 5, 2.3], [2.16, 4.36, 2.42], [2.04, 1.78, 1.84]],
    [[2.5, 5.55, 2.08], [2.62, 5, 2.28], [2.76, 4.3, 2.36], [2.6, 2.5, 2.04]],
    [[3.2, 5.28, 2.04], [3.24, 4.94, 2.16], [3.28, 4.44, 2.2], [3.02, 3.5, 2.12]],
    [[3.46, 5, 2.02], [3.46, 4.92, 2.06], [3.44, 4.8, 2.08], [3.38, 4.7, 2.06]],
  ],
  { soft: 0.04, creases: [3] },
);

/** Penutup gelap di belakang roda depan, ditulis dari bawah ke atas. */
const WHEEL_WELL = centredPanel([
  [[3.05, -1.22, 0], [2.95, -1.22, 0.7], [2.52, -1.12, 0.96]],
  [[2.95, -0.2, 0], [2.85, -0.2, 0.8], [2.42, -0.3, 1.34]],
  [[2.85, 1, 0], [2.75, 1, 0.8], [2.28, 0.9, 1.58]],
  [[2.6, 2.2, 0], [2.5, 2.2, 0.8], [2.1, 2, 1.72]],
  [[2.1, 3.5, 0], [2, 3.5, 0.9], [1.7, 3.3, 1.8]],
]);

/** Dagu di bawah lampu, ditulis dari belakang ke depan supaya menghadap ke bawah. */
const CHIN = centredPanel([
  [[2.1, 3.4, 0], [2, 3.4, 1], [1.4, 3.4, 1.74]],
  [[0.6, 3.6, 0], [0.6, 3.6, 0.8], [0.4, 3.72, 1.18]],
  [[-0.3, 3.76, 0], [-0.3, 3.76, 0.28], [-0.38, 3.8, 0.5]],
  [[-0.88, 4.06, 0], [-0.87, 4.07, 0.05], [-0.86, 4.08, 0.1]],
]);

/** Tameng dalam yang menghadap pengendara, dari bawah setang sampai lantai. */
const INNER_SHIELD = centredPanel([
  [[4.36, 6.92, 0], [4.3, 6.92, 0.4], [3.6, 6.9, 0.62], [3, 6.9, 0.62]],
  [[3.94, 5.9, 0], [3.9, 5.9, 0.62], [3.5, 5.95, 1.1], [2.7, 6.1, 1.5]],
  [[3.5, 5.05, 0], [3.54, 5.05, 0.9], [3.5, 5.1, 1.7], [3.2, 5.2, 2.04]],
  [[3.3, 3.9, 0], [3.4, 3.9, 1.1], [3.44, 3.9, 1.75], [3.1, 3.9, 2.06]],
  [[3.5, 2.84, 0], [3.64, 2.84, 1.1], [3.7, 2.84, 1.78], [3.2, 2.9, 2.04]],
  [[3.95, 0.84, 0], [4.06, 0.84, 1.1], [4.1, 0.84, 1.7], [3.8, 0.9, 1.98]],
  [[4.2, 0.25, 0], [4.28, 0.25, 1.1], [4.3, 0.25, 1.7], [4.1, 0.3, 1.96]],
]);

const LOWER_SHIELD = panel(
  [
    [[2.06, 1.96, 1.72], [2.25, 0.9, 1.58], [2.42, -0.3, 1.34], [2.5, -1.12, 0.96]],
    [[2.62, 2.62, 2], [2.75, 1.2, 2.02], [2.95, -0.3, 1.82], [3, -1.24, 1.14]],
    [[3.02, 3.6, 2.08], [3.2, 1.8, 2.1], [3.56, -0.36, 1.96], [3.6, -1.24, 1.26]],
    [[3.42, 4.76, 2.06], [3.72, 2.84, 2.04], [4.34, -0.4, 1.98], [4.4, -1.22, 1.3]],
  ],
  { soft: 0.15 },
);

/** Sisi bawah lantai yang menyambung sampai ke bawah jok. */
const SKIRT = panel(
  [
    [[4.27, 0.3, 1.92], [4.31, 0.1, 2.02], [4.36, -0.4, 1.98], [4.42, -1.22, 1.3]],
    [[5, 0.42, 1.88], [5, 0.2, 2.06], [5.05, -0.42, 2], [5.1, -1.18, 1.32]],
    [[5.8, 0.56, 1.84], [5.8, 0.3, 2.04], [5.7, -0.3, 1.94], [5.64, -0.9, 1.4]],
    [[6.8, 0.58, 1.8], [6.8, 0.36, 2], [6.76, 0.05, 1.92], [6.7, -0.2, 1.5]],
    [[7.7, 0.82, 1.74], [7.7, 0.6, 1.94], [7.7, 0.3, 1.86], [7.72, 0.02, 1.5]],
    [[8.5, 1.6, 1.7], [8.55, 1.3, 1.9], [8.6, 0.8, 1.82], [8.6, 0.3, 1.5]],
    [[9.5, 2.1, 1.6], [9.55, 1.95, 1.72], [9.6, 1.8, 1.68], [9.65, 1.6, 1.5]],
  ],
  { soft: 0.12 },
);

const FLOOR = centredPanel([
  [[4.18, 0.24, 0], [4.24, 0.26, 1.88]],
  [[5, 0.41, 0], [5, 0.41, 1.88]],
  [[5.9, 0.55, 0], [5.9, 0.55, 1.84]],
]);

/** Badan di bawah jok, ditulis dari lantai ke atas. */
const UNDER_SEAT = centredPanel(
  [
    [[5.78, 0.4, 0], [5.8, 0.4, 1.06], [6.1, 0.4, 1.58], [7.6, 0.5, 1.8]],
    [[5.9, 2, 0], [5.93, 2, 1.1], [6.3, 2, 1.62], [8.4, 1.9, 1.86]],
    [[5.64, 3.2, 0], [5.67, 3.2, 1.05], [6.2, 3.2, 1.5], [8.6, 3.3, 1.72]],
    [[5.74, 3.74, 0], [5.78, 3.74, 0.98], [6.3, 3.72, 1.38], [8.8, 4.2, 1.52]],
  ],
  { soft: 0.12 },
);

const SEAT = centredPanel(
  [
    [[5.44, 4.02, 0], [5.46, 4.02, 0.5], [5.48, 3.94, 0.8], [5.56, 3.76, 0.88]],
    [[5.86, 4.5, 0], [5.88, 4.49, 0.68], [5.86, 4.16, 1.06], [5.9, 3.7, 1.08]],
    [[6.5, 4.94, 0], [6.5, 4.94, 0.86], [6.46, 4.5, 1.32], [6.5, 3.66, 1.34]],
    [[7.3, 5.14, 0], [7.3, 5.15, 1.02], [7.3, 4.72, 1.52], [7.3, 3.7, 1.54]],
    [[8.2, 5.12, 0], [8.2, 5.15, 1.12], [8.2, 4.82, 1.62], [8.2, 3.9, 1.62]],
    [[9.2, 5.28, 0], [9.2, 5.32, 1.12], [9.2, 5.04, 1.6], [9.2, 4.44, 1.6]],
    [[10.3, 5.66, 0], [10.3, 5.68, 1.04], [10.3, 5.44, 1.44], [10.3, 4.9, 1.46]],
    [[11.6, 5.8, 0], [11.6, 5.8, 0.9], [11.6, 5.62, 1.24], [11.6, 5.28, 1.28]],
    [[12.7, 5.92, 0], [12.7, 5.91, 0.72], [12.7, 5.76, 1], [12.7, 5.34, 1.06]],
    [[13.1, 5.88, 0], [13.1, 5.86, 0.56], [13.1, 5.7, 0.8], [13.1, 5.36, 0.88]],
  ],
  { soft: 0.5 },
);

const SIDE_UPPER = panel(
  [
    [[8.1, 3.34, 1.76], [8.08, 3.3, 1.78], [8.12, 3.24, 1.76]],
    [[8.84, 4.3, 1.66], [8.9, 3.86, 1.92], [8.96, 3.42, 1.92]],
    [[9.8, 4.7, 1.56], [9.8, 4.22, 1.98], [9.8, 3.36, 2]],
    [[10.9, 5.12, 1.46], [10.9, 4.66, 1.9], [10.6, 3.32, 1.96]],
    [[11.6, 5.3, 1.38], [11.7, 4.96, 1.78], [11.65, 3.84, 1.86]],
    [[12.74, 5.3, 1.18], [12.7, 5.12, 1.52], [12.35, 4.2, 1.66]],
    [[13.6, 5.5, 1.06], [13.5, 5.34, 1.3], [13.2, 4.72, 1.4]],
    [[14.42, 5.77, 0.96], [14.3, 5.62, 1.04], [14.1, 5.26, 1.1]],
  ],
  { soft: 0.1 },
);

const SIDE_LOWER = panel(
  [
    [[6.36, 2.24, 1.62], [6.34, 2.2, 1.64], [6.42, 2.1, 1.62]],
    [[7, 2.64, 1.78], [7.05, 2.46, 2], [7.1, 2.04, 1.78]],
    [[8, 3.2, 1.88], [8, 2.68, 2.2], [8, 1.98, 1.86]],
    [[8.96, 3.42, 1.96], [9, 2.84, 2.24], [8.9, 1.88, 1.84]],
    [[9.8, 3.36, 2], [9.7, 2.94, 2.2], [9.6, 2.1, 1.84]],
    [[10.55, 3.3, 1.96], [10.4, 3.06, 2.04], [10.3, 2.8, 1.9]],
  ],
  { soft: 0.1 },
);

const TAIL_LOWER = panel(
  [
    [[10.4, 3.34, 1.9], [10.5, 3.1, 1.88], [10.55, 3, 1.7]],
    [[11.65, 3.86, 1.82], [11.8, 3.58, 1.8], [11.9, 3.4, 1.5]],
    [[12.4, 4.26, 1.62], [12.6, 3.96, 1.6], [12.7, 3.8, 1.3]],
    [[13.3, 4.8, 1.36], [13.5, 4.48, 1.32], [13.5, 4.3, 1.05]],
    [[14.1, 5.3, 1.08], [14.3, 5.1, 1.03], [14.35, 5, 0.8]],
    [[14.46, 5.7, 0.98], [14.7, 5.56, 0.92], [14.74, 5.45, 0.7]],
  ],
  { soft: 0.12 },
);

const TAIL_TOP = centredPanel(
  [
    [[12.9, 5.6, 0], [12.9, 5.6, 0.8], [12.9, 5.32, 1.14]],
    [[13.9, 5.8, 0], [13.9, 5.8, 0.76], [13.9, 5.6, 1.02]],
    [[14.8, 6.02, 0], [14.8, 6.02, 0.7], [14.7, 5.84, 0.96]],
    [[15.02, 6.08, 0], [15.02, 6.08, 0.66], [15, 6, 0.9]],
  ],
  { soft: 0.1 },
);

/** Lampu belakang selebar buntut, ditulis dari atas ke bawah. */
const TAIL_LAMP = centredPanel([
  [[14.98, 6, 0], [14.96, 6, 0.72], [14.5, 5.82, 1.06]],
  [[15.02, 5.8, 0], [14.94, 5.8, 0.74], [14.5, 5.64, 1.08]],
  [[14.76, 5.46, 0], [14.7, 5.48, 0.68], [14.42, 5.5, 0.98]],
]);

/** Bawah buntut, ditulis dari belakang ke depan supaya menghadap ke bawah. */
const UNDERTRAY = centredPanel([
  [[14.74, 5.46, 0], [14.72, 5.46, 0.68]],
  [[13.5, 4.34, 0], [13.5, 4.34, 1.02]],
  [[11.9, 3.44, 0], [11.9, 3.44, 1.46]],
  [[10.6, 3.1, 0], [10.6, 3.1, 1.66]],
]);

/** Spatbor depan berparuh. Bagian belakangnya turun menutup pangkal garpu. */
const FENDER = centredPanel(
  [
    [[-1.9, 2.26, 0], [-1.88, 2.25, 0.1], [-1.84, 2.22, 0.2]],
    [[-1.5, 2.74, 0], [-1.46, 2.68, 0.38], [-1.36, 2.42, 0.58]],
    [[-0.9, 3.14, 0], [-0.84, 3.06, 0.54], [-0.74, 2.62, 0.8]],
    [[-0.22, 3.46, 0], [-0.16, 3.32, 0.66], [-0.1, 2.68, 0.96]],
    [[0.42, 3.5, 0], [0.44, 3.32, 0.76], [0.42, 2.28, 1.14]],
    [[0.98, 3.42, 0], [1, 3.18, 0.82], [0.76, 1.56, 1.26]],
    [[1.56, 3.06, 0], [1.56, 2.8, 0.84], [1.24, 2.3, 1.26]],
  ],
  { soft: 0.1 },
);

const HANDLEBAR_TOP = centredPanel(
  [
    [[2.08, 7.14, 0], [2.1, 7.14, 0.1], [2.16, 7.14, 0.2]],
    [[2.34, 7.52, 0], [2.36, 7.5, 0.44], [2.42, 7.42, 0.7]],
    [[2.72, 7.92, 0], [2.74, 7.9, 0.6], [2.78, 7.72, 1.04]],
    [[3.06, 8.18, 0], [3.06, 8.18, 0.54], [3.14, 7.99, 1.12]],
    [[3.26, 8.06, 0], [3.26, 8.07, 0.52], [3.28, 7.96, 1.02]],
  ],
  { soft: 0.1 },
);

const HANDLEBAR_SHELL = panel(
  [
    [[2.1, 7.12, 0], [2.08, 7.04, 0], [2.14, 6.98, 0]],
    [[2.36, 7.42, 0.62], [2.36, 7.2, 0.78], [2.42, 6.92, 0.5]],
    [[2.78, 7.74, 1], [2.76, 7.42, 1.36], [2.76, 6.84, 0.8]],
    [[3.24, 7.98, 1.16], [3.2, 7.54, 1.7], [3.2, 6.8, 0.9]],
    [[3.6, 7.9, 1.1], [3.7, 7.44, 1.66], [3.7, 6.86, 0.8]],
    [[4.1, 7.6, 0.9], [4.24, 7.3, 1.1], [4.3, 6.96, 0.5]],
  ],
  { soft: 0.1 },
);

const METER = centredPanel([
  [[3.2, 8, 0], [3.24, 8, 0.96], [3.3, 7.9, 1.16]],
  [[3.7, 7.84, 0], [3.7, 7.82, 0.98], [3.7, 7.66, 1.2]],
  [[4.18, 7.5, 0], [4.18, 7.48, 0.7], [4.2, 7.34, 0.94]],
]);

/** Sirip behel di sisi kiri. */
const RAIL = block(
  [
    [[11.9, 5.4, 1.06], [11.9, 5.42, 1.32], [11.9, 5.28, 1.34], [11.9, 5.26, 1.06]],
    [[12.8, 5.98, 1], [12.8, 5.96, 1.34], [12.8, 5.76, 1.36], [12.8, 5.8, 1]],
    [[13.8, 6.32, 0.86], [13.8, 6.29, 1.18], [13.8, 6.12, 1.2], [13.8, 6.16, 0.86]],
    [[14.84, 6.52, 0.7], [14.84, 6.5, 0.9], [14.84, 6.42, 0.92], [14.84, 6.43, 0.7]],
  ],
  0.05,
);

/** Lengan yang menghubungkan buntut dengan dudukan pelat nomor. */
const PLATE_ARM = block(
  [
    [[12.6, 4.3, 0.55], [12.6, 4.3, -0.55], [12.7, 3.9, -0.5], [12.7, 3.9, 0.5]],
    [[13.6, 4.66, 0.5], [13.6, 4.66, -0.5], [13.7, 4.26, -0.45], [13.7, 4.26, 0.45]],
    [[14.7, 4.66, 0.42], [14.7, 4.66, -0.42], [14.6, 4.3, -0.4], [14.6, 4.3, 0.4]],
  ],
  0.08,
);

/** Dudukan pelat nomor yang menggantung di belakang roda, ditulis dari atas ke bawah. */
const PLATE_HOLDER = centredPanel(
  [
    [[14.5, 4.56, 0], [14.46, 4.56, 0.44], [13.9, 4.4, 0.62]],
    [[14.98, 4.1, 0], [14.94, 4.1, 0.56], [14.36, 3.7, 0.7]],
    [[15.36, 3, 0], [15.32, 3, 0.52], [14.92, 2.8, 0.62]],
    [[15.92, 1.86, 0], [15.88, 1.86, 0.44], [15.56, 1.74, 0.52]],
    [[16.22, 1.12, 0], [16.2, 1.12, 0.3], [16, 1.08, 0.38]],
  ],
  { soft: 0.12 },
);

const AIR_BOX = panel(
  [
    [[9.8, 1.5, 1.2], [9.78, 1.3, 1.3], [9.8, 1.05, 1.2]],
    [[10.2, 2.06, 1.1], [10.2, 1.72, 1.94], [10.2, 0.96, 1.82]],
    [[11.5, 2.44, 1.1], [11.5, 1.98, 2.26], [11.5, 0.9, 2.04]],
    [[12.6, 2.22, 1.1], [12.6, 1.88, 2.14], [12.6, 0.86, 1.92]],
    [[13, 1.9, 1.1], [13.02, 1.6, 1.5], [13, 1.1, 1.4]],
  ],
  { soft: 0.12 },
);

function createBody(): Item[] {
  return [
    ["paint", COWL_TOP.solid],
    ["graphite", VISOR.solid],
    ["plastic", CHIN.solid],
    ["plastic", WHEEL_WELL.solid],
    ["plastic", INNER_SHIELD.solid],
    ["plastic", FLOOR.solid],
    ["plastic", UNDER_SEAT.solid],
    ["seat", SEAT.solid],
    ["plastic", TAIL_TOP.solid],
    ["glass", TAIL_LAMP.solid],
    ["plastic", UNDERTRAY.solid],
    ["plastic", PLATE_HOLDER.solid],
    ["plastic", PLATE_ARM],
    ["paint", FENDER.solid],
    ["paint", HANDLEBAR_TOP.solid],
    ["graphite", METER.solid],
    ["graphite", AIR_BOX.solid],
    ["graphite", box(0.34, 0.12, 2.1, 0.05).rotateZ(0.32).translate(13.7, 6.2, 0)],
    ...paired([
      ["glass", LAMP.solid],
      ["paint", CHEEK.solid],
      ["paint", WING.solid],
      ["plastic", LOWER_SHIELD.solid],
      ["plastic", SKIRT.solid],
      ["paint", SIDE_UPPER.solid],
      ["paint", SIDE_LOWER.solid],
      ["plastic", TAIL_LOWER.solid],
      ["graphite", HANDLEBAR_SHELL.solid],
      ["graphite", RAIL],
    ]),
  ];
}

/** Lampu, sein, dan panel yang menempel di tameng depan. */
function createFrontDetails(): Item[] {
  return [
    // Isi gelap di balik tameng, supaya cahaya tidak menembus celah antar panel.
    [
      "plastic",
      block([
        [[0.5, 5.2, 0.9], [0.5, 5.2, -0.9], [0.4, 4.1, -0.9], [0.4, 4.1, 0.9]],
        [[1.6, 6.1, 1.5], [1.6, 6.1, -1.5], [1.6, 3.6, -1.7], [1.6, 3.6, 1.7]],
        [[3, 6.3, 1.7], [3, 6.3, -1.7], [2.9, 3.4, -1.9], [2.9, 3.4, 1.9]],
      ]),
    ],
    ...[1.1, 1.36, 1.62].map((row): Item => ["plastic", VISOR.patch([[row, 1.45, row + 0.1, 1.45], [row + 0.06, 2, row + 0.16, 2], [row, 2.55, row + 0.1, 2.55]], 0.02)]),
    ...paired([
      // Lampu utama di balik kaca gelap, dengan satu sekat, lalu garis lampu siang di atasnya.
      ["lens", LAMP.patch([[0.92, 0.92, 1.06, 1.7], [1.5, 0.84, 1.64, 1.78], [2.2, 0.8, 2.34, 1.74], [2.86, 0.8, 2.92, 1.5]], 0.02)],
      ["glass", LAMP.patch([[1.62, 0.7, 1.8, 1.84], [1.7, 0.7, 1.88, 1.84]], 0.028)],
      ["ceramic", LAMP.patch([[0.94, 0.3, 0.95, 0.42], [1.7, 0.26, 1.7, 0.4], [2.5, 0.26, 2.5, 0.44], [3.3, 0.34, 3.26, 0.56]], 0.025)],
      ["ceramic", LAMP.patch([[3.62, 0.5, 3.5, 1.3], [4.1, 0.5, 3.8, 1.2], [4.6, 0.7, 4, 1.16]], 0.025)],
      ["plastic", WING.patch([[2.2, 1.2, 2.6, 1.14], [2.04, 1.8, 2.5, 1.8], [1.9, 2.36, 2.3, 2.44], [1.86, 2.56, 2.1, 2.66]], 0.02)],
      ["darkSteel", LOWER_SHIELD.mount(hexagon(0.05, 0, 0.03), [1.2, 1.2], 0.005)],
      ["darkSteel", LOWER_SHIELD.mount(hexagon(0.05, 0, 0.03), [2.3, 0.5], 0.005)],
    ]),
  ];
}

/** Kunci kontak, gantungan barang, dan laci di sisi dalam tameng. */
function createInnerShieldDetails(): Item[] {
  return [
    ...moved(createIgnition(), (shape) => INNER_SHIELD.mount(shape, [1.7, 1.9], 0)),
    ["steel", tube([[3.56, 4.55, -0.16], [3.86, 4.42, -0.14], [3.98, 4.6, 0], [3.86, 4.42, 0.14], [3.56, 4.55, 0.16]], 0.05, 24)],
    ["rubber", INNER_SHIELD.seam([[1, 1.2], [1, 2], [1, 3], [1, 4], [1, 4.8]], 0.018)],
    ...paired([
      ["plastic", INNER_SHIELD.patch([[2.5, 3.3, 2.5, 4.7], [3.1, 3.3, 3.1, 4.75], [3.7, 3.35, 3.7, 4.7]], 0.03)],
      ["rubber", INNER_SHIELD.seam([[2, 4.96], [3, 4.98], [4, 5], [5, 5], [5.9, 5]], 0.018)],
    ]),
  ];
}

function createHandlebarDetails(): Item[] {
  return [
    ["glass", METER.patch([[0.24, 1.2, 0.24, 2.8], [1, 1.14, 1, 2.86], [1.6, 1.3, 1.6, 2.7]], 0.02)],
    ["ceramic", METER.patch([[0.6, 1.5, 0.66, 1.5], [0.6, 2, 0.66, 2], [0.6, 2.5, 0.66, 2.5]], 0.028)],
    ["ceramic", METER.patch([[0.92, 1.66, 1.2, 1.66], [0.92, 2, 1.2, 2], [0.92, 2.34, 1.2, 2.34]], 0.028)],
    // Selang rem dari master di gagang kanan ke kaliper, dan kabel rem belakang dari gagang kiri.
    ["rubber", tube([[3.7, 7.4, -1.05], [3.2, 6.9, -0.9], [2.9, 6.3, -0.5], [2.1, 3.6, 0.4], [1.8, 2.4, 0.9], [1.6, 1, 1.1], [1.5, 0.1, 0.96], [1.42, -0.35, 0.85]], 0.05, 56)],
    ["rubber", tube([[3.7, 7.2, 1.4], [3.6, 6.8, 0.95], [3.5, 6.4, 0.5]], 0.045, 20)],
    ["rubber", tube([[3.95, 7.2, -1.7], [3.7, 6.8, -1], [3.5, 6.4, -0.4]], 0.045, 20)],
  ];
}

function createFloorDetails(): Item[] {
  return [
    ...[-1.44, -0.96, -0.48, 0, 0.48, 0.96, 1.44].map((z): Item => ["rubber", box(1.5, 0.07, 0.2, 0.03).rotateZ(0.17).translate(5.06, 0.46, z)]),
    ...paired([
      ["rubber", SKIRT.seam([[0.1, 1.5], [1, 1.5], [2, 1.52], [3, 1.5], [4, 1.44], [5, 1.4]], 0.016)],
      ["rubber", UNDER_SEAT.seam([[0.12, 4.34], [0.8, 4.28], [1.5, 4.4], [2.3, 4.2]], 0.018)],
    ]),
  ];
}

function createTailDetails(): Item[] {
  return [
    ["rubber", SEAT.seam([[6.16, 0.5], [6.2, 1.4], [6.24, 2.2], [6.26, 3], [6.24, 3.8], [6.2, 4.6], [6.16, 5.5]], 0.02)],
    ["ceramic", TAIL_LAMP.patch([[0.3, 0.6, 0.5, 0.6], [0.34, 1.6, 0.54, 1.6], [0.34, 2, 0.54, 2], [0.34, 2.4, 0.54, 2.4], [0.3, 3.4, 0.5, 3.4]], 0.03)],
    ...moved(createNumberPlate(), (shape) => shape.rotateZ(0.36).translate(15.26, 3.5, 0)),
    ["lens", box(0.16, 0.1, 0.5, 0.04).rotateZ(-0.3).translate(14.98, 4.32, 0)],
    ["plastic", box(0.4, 0.12, 0.72, 0.05).rotateZ(-0.3).translate(14.9, 4.42, 0)],
    ["glass", box(0.05, 0.24, 0.5, 0.05).rotateZ(0.46).translate(15.72, 2.46, 0)],
    ...paired([
      ["lens", TAIL_LAMP.patch([[0.72, 2.12, 0.66, 3.5], [1.2, 2.12, 1.14, 3.4], [1.74, 2.12, 1.7, 3.1]], 0.025)],
      ["rubber", SEAT.seam([[0.6, 4.5], [1.5, 4.56], [2.5, 4.56], [3.5, 4.56], [4.5, 4.56], [5.5, 4.56], [6.5, 4.5], [7.5, 4.5], [8.4, 4.5]], 0.018)],
      ["graphite", SIDE_UPPER.patch([[4.7, 0.9, 5, 0.9], [4.62, 1.4, 4.9, 1.4], [4.5, 1.86, 4.72, 1.86]], 0.02)],
      ["graphite", TAIL_LOWER.patch([[1.1, 0.5, 1.1, 1.2], [2, 0.46, 2, 1.2], [3, 0.5, 3, 1.1]], 0.02)],
      ...moved(createSignal(1, 1), (shape) => shape.translate(14.36, 4.4, 0.52)),
      ["steel", hexagon(0.06, 0, 0.05).translate(12.3, 5.62, 1.35)],
      // Injakan kaki pembonceng.
      ...createPeg([9.06, 1.3, 1.66], 0.62, 1),
      ["darkSteel", box(0.5, 0.34, 0.3, 0.1).rotateZ(0.5).translate(9.06, 1.32, 1.56)],
    ]),
  ];
}

/** Tutup CVT bersudut, dari puli depan sampai rumah gir di roda belakang. */
const cvtCover = (inset: number) => {
  const corners: [number, number][] = [
    [7.86, 0.1], [7.98, 0.94], [8.46, 1.28], [9.5, 1.24], [10.1, 1.34], [11.1, 1.36], [12, 1.02], [12.6, 0.44],
    [12.6, -0.16], [12.06, -0.62], [11.2, -0.86], [10.1, -0.8], [9.3, -0.9], [8.4, -0.7],
  ];
  const [middleX, middleY] = [10.2, 0.24];
  return roundedShape(
    corners.map(([x, y]) => [x - Math.sign(x - middleX) * Math.min(inset, Math.abs(x - middleX)), y - Math.sign(y - middleY) * inset]),
    0.22,
  );
};

/** Rumah mesin dan tutup CVT. */
function createDrivetrain(): Item[] {
  const crankcase = roundedShape([[7.4, -0.3], [7.5, 0.7], [8.2, 1.2], [9.7, 1.2], [10.3, 0.7], [10.3, -0.3], [9.6, -0.98], [8, -1.02]], 0.2);
  const radiator = roundedShape([[7.5, 0.1], [7.8, 1.06], [8.9, 1.42], [10.1, 0.98], [9.9, -0.22], [8.9, -0.76], [7.9, -0.6]], 0.14);
  const opening = roundedShape([[7.8, 0.12], [8, 0.86], [8.86, 1.14], [9.8, 0.78], [9.64, -0.08], [8.84, -0.5], [8.04, -0.38]], 0.1);
  radiator.holes.push(new Path(opening.getPoints(4).reverse()));
  return [
    ["plastic", plate(cvtCover(0), 0.5, 1.64, 0.1)],
    ["graphite", plate(cvtCover(0.2), 1.6, 1.86, 0.09)],
    ["darkSteel", plate(roundedShape([[11.4, 1], [12.4, 0.86], [13.04, 0.4], [13.04, -0.22], [12.3, -0.6], [11.4, -0.5]], 0.3), 0.42, 1.05, 0.08)],
    ["castMetal", plate(crankcase, -0.92, 0.56, 0.16)],
    // Kipas pendingin di sisi kanan, di balik tutup berbilah miring.
    ["graphite", plate(opening, -1.06, -0.9, 0.02)],
    ["plastic", plate(radiator, -1.4, -0.86, 0.08)],
    ...around(9).map((_, i): Item => ["plastic", box(2.6 - Math.abs(i - 4) * 0.28, 0.08, 0.2, 0.02).rotateX(-0.5).rotateZ(-0.42).translate(8.84 + (i - 4) * 0.055, 0.32 + (i - 4) * 0.17, -1.22)]),
  ];
}

function createDrivetrainDetails(): Item[] {
  return [
    ...bolts([[8.02, 0.86], [9.66, 1.14], [11.24, 1.22], [12.36, 0.52], [12.12, -0.44], [10.2, -0.7], [8.44, -0.58]], 1.6, 1.7, 0.075),
    // Celah pendingin puli depan dan rusuk di tutup belakang.
    ["plastic", createVent(0.62, 0.72, 6, 0.05).translate(8.6, 0.27, 1.85)],
    ...[0.62, 0.34, 0.06].map((y, i): Item => ["graphite", box(1.1 - i * 0.12, 0.06, 0.05, 0.02).rotateZ(-0.12).translate(11.6 + i * 0.03, y, 1.87)]),
    ["darkSteel", hexagon(0.17, 1.04, 1.2).translate(WHEELBASE, REAR_AXLE_Y, 0)],
    // Engkol kaki yang terlipat di bawah tutup CVT.
    ["darkSteel", turned([[0, 1.84], [0.17, 1.84], [0.17, 2.02], [0.1, 2.06], [0, 2.06]], 24).translate(11.2, -0.3, 0)],
    ["darkSteel", tube([[11.2, -0.3, 1.98], [10.7, -0.66, 2.04], [9.6, -0.9, 2.06], [8.6, -0.92, 2.08]], 0.085, 28)],
    ["rubber", tube([[8.62, -0.92, 1.98], [8.62, -0.92, 2.56]], 0.12, 4)],
    // Panel, baut, dan belalai saringan udara.
    ["plastic", AIR_BOX.patch([[1.3, 1.2, 1.3, 1.7], [2, 1.18, 2, 1.74], [2.8, 1.24, 2.8, 1.66]], 0.03)],
    ...[[0.86, 1.86], [2.1, 1.88], [3.2, 1.84]].map(([row, fold]): Item => ["darkSteel", AIR_BOX.mount(hexagon(0.055, 0, 0.04), [row, fold], 0.005)]),
    ["rubber", tube([[9.8, 1.3, 1.1], [9.3, 1.6, 0.8], [8.8, 1.8, 0.35]], 0.2, 20)],
    // Kabel rem tromol sampai ke lengan rem.
    ["rubber", tube([[8.2, -0.7, 0.95], [9.4, -1, 0.86], [10.8, -0.96, 0.72], [11.6, -0.76, 0.62]], 0.045, 28)],
    ...bolts([[7.72, 0.62], [8.9, 1.28], [9.98, 0.42], [8.9, -0.64]], -1.46, -1.38, 0.06),
  ];
}

function createExhaust(): Item[] {
  return [
    ["darkSteel", tube([[7, -0.3, -0.2], [7.3, -1, -0.7], [8.6, -1.05, -1.25], [10, -0.6, -1.6]], 0.16, 40)],
    ...createAngularMuffler({ from: [9.8, -0.64, -1.72], to: [14.3, 1.3, -1.84], size: 0.62 }),
    ["darkSteel", box(0.5, 0.9, 0.08, 0.1).rotateZ(-0.3).translate(11.5, 0.5, -1.2)],
  ];
}

/** Lengan ayun kanan, standar tengah, dan standar samping yang terlipat. */
function createStands(): Item[] {
  return [
    ["graphite", plate(roundedShape([[9.2, 0.6], [10.8, 0.62], [12.9, 0.38], [12.95, -0.16], [10.8, 0.08], [9.2, 0]], 0.18), -0.92, -0.7, 0.04)],
    ["darkSteel", hexagon(0.17, -1.08, -0.9).translate(WHEELBASE, REAR_AXLE_Y, 0)],
    ["darkSteel", tube([[7.2, -0.6, 1.1], [7.6, -0.9, 1.4], [9.6, -1.22, 1.5], [9.95, -1.22, 1.62]], 0.09, 28)],
    ["darkSteel", box(0.5, 0.07, 0.3, 0.05).rotateZ(-0.1).translate(10.05, -1.24, 1.64)],
    ...paired([["darkSteel", tube([[8.7, -0.7, 0.45], [9.6, -1.25, 0.75], [10.6, -1.42, 0.95], [11, -1.4, 1.25]], 0.1, 24)]]),
    ["darkSteel", tube([[9.9, -1.32, -0.82], [9.9, -1.32, 0.82]], 0.08, 4)],
    ["steel", tube([[8.8, -0.72, 0.5], [9.8, -1.1, 0.62]], 0.06, 8)],
  ];
}

function createFrame(): Item[] {
  return [
    ["darkSteel", tube([[3.4, 6.6, 0], [2.5, 4.4, 0]], 0.24)],
    ...paired([
      [
        "darkSteel",
        tube([[2.7, 5, 0.12], [3.1, 2.5, 0.35], [3.8, 0, 0.6], [7, -0.12, 0.7], [7.9, 1.6, 0.8], [9.4, 3.6, 0.85], [14.2, 5.2, 0.6]], 0.15, 64),
      ],
    ]),
  ];
}

/** Semua bagian motor yang tidak ikut berputar, di luar keempat sistem yang bisa dipelajari. */
export const BODYWORK = mergeByFinish([
  ...createFork({ rake: (26.5 / 180) * Math.PI, offset: 0.28, lower: 2.6, upper: 4, spread: 0.86, caliper: [1.36, 0, 0.78] }),
  ...createBody(),
  ...moved(createControls([1, -1]), (shape) => shape.translate(3.78, 7.3, 0)),
  ...createDrivetrain(),
  ...createExhaust(),
  ...createStands(),
  ...moved(createShockAbsorber(), (shape) => shape.rotateZ(0.2).translate(11.9, 2.4, 1.05)),
  ...createFrame(),
]);

/** Panel, lampu, kabel, dan baut di permukaan motor. */
export const DETAILS = mergeByFinish([
  ...createFrontDetails(),
  ...createInnerShieldDetails(),
  ...createHandlebarDetails(),
  ...createFloorDetails(),
  ...createTailDetails(),
  ...createDrivetrainDetails(),
  // Spatbor belakang di atas ban.
  ["plastic", createFender(2.62, 0.46, 0.86, 2.1).translate(WHEELBASE, REAR_AXLE_Y, 0)],
]);
