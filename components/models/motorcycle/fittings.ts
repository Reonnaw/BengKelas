import { type BufferGeometry, Vector3 } from "three";
import { LoftGeometry } from "three/addons/geometries/LoftGeometry.js";
import type { Finish } from "@/components/viewer/finish";
import { coil, hexagon, plate, roundedShape, tube, turned } from "@/components/viewer/geometry";
import { block, paired } from "./panel";
import {
  aimed,
  box,
  ellipsoid,
  type Item,
  type MergedParts,
  mergeByFinish,
  moved,
  type Side,
  type Triple,
  upright,
} from "./shapes";

// Perlengkapan yang bentuknya sama di semua motor. BELUM DIVERIFIKASI, bukan salinan satu merek.

/** Ban, pelek, dan tromol tengah. Jari-jarinya berbeda di tiap motor. */
export function createWheel(spokes: Item[], rim: Finish): MergedParts {
  const sidewall = [[1.8, 0.25], [1.88, 0.35], [1.95, 0.365], [1.97, 0.385], [2.01, 0.385], [2.03, 0.375], [2.12, 0.42], [2.2, 0.415], [2.22, 0.43], [2.25, 0.425], [2.3, 0.39], [2.36, 0.335]] as const;
  return mergeByFinish([
    ["rubber", turned(sidewall.map(([radius, z]) => [radius, -z]), 72)],
    ["rubber", turned(sidewall.toReversed().map(([radius, z]) => [radius, z]), 72)],
    ["tyre", turned([[2.35, -0.34], [2.43, -0.24], [2.485, -0.12], [2.5, 0], [2.485, 0.12], [2.43, 0.24], [2.35, 0.34]], 72)],
    [
      rim,
      turned(
        [
          [1.6, -0.1], [1.63, -0.2], [1.7, -0.23], [1.72, -0.29], [1.78, -0.33], [1.86, -0.33], [1.87, -0.29], [1.84, -0.26], [1.74, -0.2],
          [1.74, 0.2], [1.84, 0.26], [1.87, 0.29], [1.86, 0.33], [1.78, 0.33], [1.72, 0.29], [1.7, 0.23], [1.63, 0.2], [1.6, 0.1], [1.6, -0.1],
        ],
        72,
      ),
    ],
    [
      rim,
      turned(
        [
          [0.12, -0.44], [0.27, -0.44], [0.3, -0.4], [0.3, -0.34], [0.42, -0.32], [0.42, -0.25], [0.31, -0.2], [0.31, 0.2],
          [0.42, 0.25], [0.42, 0.32], [0.3, 0.34], [0.3, 0.4], [0.27, 0.44], [0.12, 0.44],
        ],
        40,
      ),
    ],
    ["rubber", turned([[0.1, -0.455], [0.24, -0.455], [0.24, 0.455], [0.1, 0.455]], 28)],
    // Pentil.
    ["rubber", tube([[0, 1.62, 0.05], [0, 1.42, 0.12]], 0.035, 2)],
    ["chrome", tube([[0, 1.42, 0.12], [0, 1.34, 0.145]], 0.045, 2)],
    ...spokes,
  ]);
}

type Fork = {
  /** Kemiringan dari garis tegak, dalam radian. */
  rake: number;
  /** Jarak tabung di belakang poros roda. */
  offset: number;
  spread: number;
  /** Titik tengah dudukan kaliper, di sisi kiri. */
  caliper: Triple;
};

/** Poros roda, mur, dan lengan dudukan kaliper. Sama untuk kedua jenis garpu. */
function createForkEnd({ offset, spread, caliper: [x, y, z] }: Fork): Item[] {
  return [
    ...paired([
      ["steel", turned([[0, 0.2], [0.17, 0.2], [0.17, 0.27], [0, 0.27]], 24).translate(0, 0, spread)],
      ["darkSteel", hexagon(0.12, 0, 0.12).translate(0, 0, spread + 0.25)],
    ]),
    ...[0.32, -0.3].map(
      (rise): Item => ["graphite", aimed(box(0.2, 0.13, 1, 0.05).translate(0, 0, 0.5).scale(1, 1, x - offset), [offset + 0.1, rise * 0.6 + 0.1, spread - 0.1], [x, y + rise, z])],
    ),
  ];
}

/** Garpu teleskopik biasa. Tabung bawahnya sepanjang `lower`, lalu batangnya masuk ke bodi depan. */
export function createFork(fork: Fork & { lower: number; upper: number }): Item[] {
  const { rake, offset, lower, upper, spread } = fork;
  const place = (shape: BufferGeometry) => upright(shape).rotateZ(-rake).translate(offset, 0, spread);
  return [
    ...createForkEnd(fork),
    ...paired([
      [
        "graphite",
        place(turned([[0, -0.62], [0.13, -0.62], [0.18, -0.56], [0.2, -0.4], [0.21, 0.4], [0.19, 0.6], [0.19, lower - 0.4], [0.22, lower - 0.34], [0.22, lower - 0.08], [0.2, lower], [0, lower]], 28)),
      ],
      ["graphite", box(offset + 0.42, 0.42, 0.34, 0.14).translate(offset / 2 - 0.02, 0, spread)],
      ["rubber", place(turned([[0.14, lower - 0.02], [0.2, lower], [0.2, lower + 0.06], [0.14, lower + 0.12]], 28))],
      ["chrome", place(turned([[0.13, lower], [0.13, upper]], 28))],
    ]),
  ];
}

/** Garpu terbalik: tabung besarnya di atas, batang krom dan penjepit porosnya di bawah. */
export function createUpsideDownFork(fork: Fork & { lower: number; upper: number }): Item[] {
  const { rake, offset, lower, upper, spread } = fork;
  const place = (shape: BufferGeometry) => upright(shape).rotateZ(-rake).translate(offset, 0, spread);
  return [
    ...createForkEnd(fork),
    ...paired([
      ["castMetal", place(turned([[0, -0.36], [0.2, -0.36], [0.25, -0.28], [0.25, 0.62], [0.22, 0.72], [0, 0.72]], 28))],
      ["castMetal", box(offset + 0.5, 0.5, 0.36, 0.16).translate(offset / 2 - 0.02, 0, spread)],
      ["chrome", place(turned([[0.15, 0.6], [0.15, lower + 0.2]], 28))],
      ["rubber", place(turned([[0.15, lower - 0.02], [0.24, lower], [0.25, lower + 0.1], [0.2, lower + 0.12]], 28))],
      ["steel", place(turned([[0.2, lower + 0.08], [0.26, lower + 0.1], [0.26, lower + 0.5], [0.24, lower + 0.56], [0.24, upper], [0, upper]], 32))],
      ...[0.2, 0.36].map((rise): Item => ["graphite", place(turned([[0.25, lower + rise], [0.268, lower + rise + 0.015], [0.268, lower + rise + 0.035], [0.25, lower + rise + 0.05]], 32))]),
    ]),
  ];
}

/** Spatbor: lembar melengkung yang mengikuti ban dan meruncing di ujung depan. Sudutnya dalam radian. */
export function createFender(radius: number, width: number, from: number, to: number): BufferGeometry {
  const sections = Array.from({ length: 41 }, (_, i) => {
    const progress = i / 40;
    const angle = from + (to - from) * progress;
    const reach = width * (1 - Math.max(0, progress - 0.7) ** 2 * 7.5);
    const outline = Array.from({ length: 15 }, (_, j) => (j / 14 - 0.5) * Math.PI);
    // Punggungnya sedikit menekuk, supaya pantulan cahayanya tegas.
    const at = (bend: number, inset: number) => {
      const distance = radius + 0.26 * Math.cos(bend) + 0.07 * Math.cos(bend) ** 12 - inset;
      return new Vector3(Math.cos(angle) * distance, Math.sin(angle) * distance, Math.sin(bend) * (reach - inset));
    };
    return [...outline.toReversed().map((bend) => at(bend, 0)), ...outline.map((bend) => at(bend, 0.05))];
  });
  return new LoftGeometry(sections, { capStart: true, capEnd: true });
}

/** Gagang karet beralur. Panjangnya 1,3 dari pangkalnya. */
function createGripShape() {
  const ribs = Array.from({ length: 12 }, (_, i) => 0.14 + i * 0.09);
  return turned(
    [[0, 0], [0.25, 0], [0.25, 0.06], [0.17, 0.1], ...ribs.flatMap((z): [number, number][] => [[0.185, z], [0.185, z + 0.055], [0.165, z + 0.065], [0.165, z + 0.085]]), [0.2, 1.24], [0.2, 1.3], [0, 1.3]],
    24,
  );
}

/** Rumah spion bersudut enam, dari punggungnya sampai bingkai kacanya. */
const MIRROR_OUTLINE = [[-0.08, 0.76], [0.36, 0.72], [0.38, -0.1], [-0.1, -0.74], [-0.38, -0.36], [-0.38, 0.44]] as const;
const mirrorRow = (x: number, size: number) => MIRROR_OUTLINE.map(([y, z]): Triple => [x, y * size, z * size]);

/** Setang, gagang, sakelar, dan spion. Titik nolnya di tengah setang. Tuas hanya ada di sisi yang disebut. */
export function createControls(levers: readonly Side[]): Item[] {
  const inner: Triple = [0.1, 0.1, 2.06];
  const outer: Triple = [0.4, 0.06, 3.35];
  const housing = (shape: BufferGeometry) => shape.rotateY(-0.12).translate(0.05, 0.09, 1.76);
  const mirror = (shape: BufferGeometry) => shape.rotateY(0.14).rotateZ(-0.06).translate(-0.06, 1.98, 2.86);
  return [
    ...paired([
      ["darkSteel", tube([[0, 0, 0.9], [0.07, 0.1, 1.9], [0.4, 0.06, 3.35]], 0.11, 20)],
      ["rubber", aimed(createGripShape(), inner, outer)],
      ["darkSteel", aimed(turned([[0, 1.3], [0.15, 1.3], [0.18, 1.34], [0.18, 1.46], [0.13, 1.52], [0, 1.52]], 24), inner, outer)],
      // Rumah sakelar dan tombolnya, menghadap ke pengendara.
      ["plastic", housing(box(0.46, 0.44, 0.46, 0.12))],
      ["rubber", housing(box(0.48, 0.025, 0.47, 0.01))],
      ["ceramic", housing(box(0.05, 0.09, 0.15, 0.02).translate(0.24, 0.12, 0))],
      ["steel", housing(box(0.06, 0.08, 0.12, 0.02).translate(0.24, -0.02, 0.06))],
      ["ceramic", housing(box(0.05, 0.07, 0.1, 0.02).translate(0.24, -0.14, -0.06))],
      // Spion: mur pengunci, tangkai, rumah, dan kaca.
      ["darkSteel", upright(hexagon(0.1, 0.2, 0.38)).translate(0, 0, 1.4)],
      ["plastic", tube([[0, 0.3, 1.4], [0, 0.9, 1.44], [-0.03, 1.3, 1.72], [-0.05, 1.72, 2.2], [-0.05, 1.9, 2.5]], 0.055, 24)],
      ["plastic", mirror(block([mirrorRow(-0.24, 0.5), mirrorRow(-0.2, 0.78), mirrorRow(-0.06, 0.96), mirrorRow(0.1, 1)], 0.09))],
      ["chrome", mirror(block([mirrorRow(0.09, 0.93), mirrorRow(0.112, 0.93)], 0.08))],
    ]),
    ...levers.flatMap(createLever),
    ...createMasterCylinder(),
  ];
}

function createLever(side: Side): Item[] {
  return [
    ["darkSteel", box(0.42, 0.2, 0.24, 0.07).translate(-0.14, 0.04, 1.46 * side)],
    ["darkSteel", upright(hexagon(0.07, -0.13, 0.17)).translate(-0.28, 0.03, 1.5 * side)],
    ["steel", tube([[-0.28, 0.03, 1.5 * side], [-0.42, 0, 1.9 * side], [-0.36, -0.06, 2.5 * side], [-0.16, -0.1, 3.1 * side], [-0.12, -0.1, 3.36 * side]], 0.062, 24)],
    ["steel", ellipsoid(0.095, 0.095, 0.095).translate(-0.12, -0.1, 3.38 * side)],
  ];
}

/** Tabung minyak rem di gagang kanan. */
function createMasterCylinder(): Item[] {
  const place = (shape: BufferGeometry) => shape.translate(-0.12, 0.32, -1.3);
  return [
    ["castMetal", place(box(0.4, 0.3, 0.56, 0.08))],
    ["graphite", place(box(0.44, 0.07, 0.6, 0.08).translate(0, 0.18, 0))],
    ["chrome", place(turned([[0, 0], [0.1, 0], [0.1, 0.03], [0, 0.03]], 20).rotateY(Math.PI / 2).translate(0.2, 0, 0))],
    ["glass", place(turned([[0, 0.02], [0.07, 0.02], [0.07, 0.04], [0, 0.04]], 20).rotateY(Math.PI / 2).translate(0.2, 0, 0))],
    ...[-0.2, 0.2].map((z): Item => ["steel", place(upright(hexagon(0.04, 0.2, 0.24)).translate(0, 0, z))]),
  ];
}

/** Lampu sein bertangkai. Pangkalnya di titik nol dan kacanya menghadap ke `facing`, -1 berarti ke depan. */
export function createSignal(side: Side, facing: Side): Item[] {
  return [
    ["rubber", turned([[0, 0], [0.1, 0], [0.075, 0.1], [0.065, 0.36], [0, 0.36]], 16).scale(1, 1, side)],
    ["plastic", ellipsoid(0.17, 0.15, 0.33).translate(0, 0, 0.58 * side)],
    ["lens", ellipsoid(0.17, 0.115, 0.285).translate(0.045 * facing, 0, 0.59 * side)],
  ];
}

/** Peredam kejut yang berdiri tegak, berpusat di titik nol. */
export function createShockAbsorber(): Item[] {
  const eye = (y: number): Item[] => [
    ["castMetal", turned([[0.08, -0.17], [0.19, -0.17], [0.19, 0.17], [0.08, 0.17]], 24).translate(0, y, 0)],
    ["darkSteel", hexagon(0.11, -0.24, 0.24).translate(0, y, 0)],
  ];
  return [
    ["chrome", upright(turned([[0, -1.3], [0.08, -1.3], [0.08, 1.42], [0, 1.42]], 20))],
    ["graphite", upright(turned([[0, -1.55], [0.17, -1.55], [0.2, -1.5], [0.2, -1.02], [0.34, -0.98], [0.34, -0.9], [0.26, -0.86], [0.2, -0.7], [0, -0.7]], 24))],
    ["graphite", upright(turned([[0, 1.18], [0.34, 1.18], [0.34, 1.26], [0.24, 1.36], [0.14, 1.5], [0, 1.5]], 24))],
    ["darkSteel", upright(coil(0.27, 2.08, 7.5, 0.07).translate(0, 0, 0.15))],
    ...eye(1.55),
    ...eye(-1.62),
  ];
}

/** Pelat nomor kosong dengan bingkai dan baut. Menghadap ke belakang, berpusat di titik nol. */
export function createNumberPlate(): Item[] {
  const facing = (shape: BufferGeometry) => shape.rotateY(Math.PI / 2);
  return [
    ["plastic", facing(box(2, 0.98, 0.07, 0.08))],
    ["ceramic", facing(box(1.86, 0.84, 0.04, 0.05).translate(0, 0, 0.045))],
    ...[-0.68, 0.68].map((x): Item => ["steel", facing(hexagon(0.045, 0.05, 0.1).translate(x, 0.28, 0))]),
  ];
}

type Muffler = { from: Triple; to: Triple; radius: number };

/** Tabung knalpot bulat dengan leher, las, tutup ujung berlubang, dan pelindung panas yang melengkung. */
export function createMuffler({ from, to, radius }: Muffler): Item[] {
  const length = new Vector3(...from).distanceTo(new Vector3(...to));
  const place = (shape: BufferGeometry) => aimed(shape, from, to);
  /** Lengkung pelindung di sisi luar tabung. `spread` adalah setengah bukaannya dalam radian. */
  const shield = (z: number, spread: number): Triple[] => {
    const turns = Array.from({ length: 9 }, (_, i) => 0.25 + (i / 4 - 1) * spread);
    const at = (reach: number) => (turn: number): Triple => [Math.cos(turn) * radius * reach, Math.sin(turn) * radius * reach, z];
    return [...turns.map(at(1.16)), ...turns.toReversed().map(at(1.08))];
  };
  return [
    [
      "graphite",
      place(turned([[0.15, 0], [0.18, 0.06], [radius * 0.82, 0.62], [radius * 0.97, 0.8], [radius, 0.95], [radius, length - 0.5], [radius * 1.04, length - 0.48], [radius * 1.04, length - 0.4], [radius * 0.98, length - 0.38]], 40)),
    ],
    ["darkSteel", place(turned([[radius * 0.98, length - 0.39], [radius * 0.86, length - 0.06], [radius * 0.72, length], [0.2, length], [0.2, length - 0.3], [0, length - 0.3]], 40))],
    ["chrome", place(turned([[0.13, length - 0.25], [0.2, length - 0.25], [0.2, length + 0.07], [0.16, length + 0.07], [0.13, length - 0.25]], 28))],
    ["steel", place(turned([[radius * 0.98, 0.93], [radius * 1.05, 0.95], [radius * 1.05, 1.03], [radius * 0.98, 1.05]], 40))],
    ["steel", place(block([shield(0.8, 0.5), shield(1.3, 1.15), shield(length * 0.62, 1.15), shield(length * 0.78, 0.6)], 0.02))],
    // Celah di pelindung panas.
    ...[0.32, 0.42, 0.52].map((share): Item => [
      "plastic",
      place(box(0.02, 0.4, 0.14, 0.01).rotateX(0.35).translate(radius * 1.17, 0, 0).rotateZ(0.25).translate(0, 0, length * share)),
    ]),
  ];
}

/** Tabung knalpot bersudut dengan pelindung panas dan tutup ujung logam, dipakai motor yang lebih baru. */
export function createAngularMuffler({ from, to, size }: { from: Triple; to: Triple; size: number }): Item[] {
  const length = new Vector3(...from).distanceTo(new Vector3(...to));
  const place = (shape: BufferGeometry) => aimed(shape, from, to);
  // Sisi luar tabung ada di x positif.
  const outline = [[-0.62, 0.7], [0.4, 0.94], [0.94, 0.42], [0.86, -0.5], [0.3, -0.92], [-0.66, -0.74]];
  /** `slant` memiringkan irisannya, supaya ujung atasnya lebih menjorok daripada ujung bawahnya. */
  const at = (z: number, scale: number, slant = 0) => outline.map(([x, y]): Triple => [x * size * scale, y * size * scale, z + y * size * scale * slant]);
  const shield = (z: number, top: number, bottom: number): Triple[] => [
    [0.3 * size, 1.04 * size * top, z], [1.06 * size, 0.46 * size * top, z], [0.98 * size, -0.54 * size * bottom, z],
    [0.8 * size, -0.5 * size * bottom, z], [0.84 * size, 0.36 * size * top, z], [0.28 * size, 0.9 * size * top, z],
  ];
  return [
    ["darkSteel", place(turned([[0.16, -0.1], [0.2, 0], [0.24, 0.5], [0, 0.5]], 28))],
    ["graphite", place(block([at(0.3, 0.42), at(1, 0.94), at(length * 0.55, 1), at(length - 0.7, 0.98, 0.18)], 0.07))],
    ["castMetal", place(block([at(length - 0.72, 1.03, 0.18), at(length - 0.4, 1.02, 0.24), at(length, 0.78, 0.46)], 0.06))],
    ["plastic", place(block([at(length - 0.02, 0.58, 0.46), at(length + 0.015, 0.56, 0.46)], 0.05))],
    ["steel", place(turned([[0.13, length], [0.19, length], [0.19, length + 0.16], [0.13, length + 0.16], [0.13, length]], 24).translate(0.08, 0.06, 0))],
    ["plastic", place(block([shield(0.8, 0.5, 0.3), shield(1.3, 1, 0.9), shield(length * 0.55, 1, 1), shield(length - 1, 0.9, 0.4)], 0.03))],
    ...[1.5, length * 0.58].map((z): Item => ["steel", place(hexagon(0.07, 0, 0.05).rotateY(Math.PI / 2).translate(1.03 * size, 0, z))]),
  ];
}

/** Kunci kontak dengan anak kunci yang tergantung. Menghadap sumbu z positif. */
export function createIgnition(): Item[] {
  return [
    ["graphite", turned([[0, 0], [0.26, 0], [0.26, 0.05], [0.2, 0.08], [0, 0.08]], 32)],
    ["chrome", turned([[0.08, 0.07], [0.15, 0.07], [0.15, 0.11], [0.08, 0.11]], 24)],
    ["steel", box(0.03, 0.12, 0.24, 0.01).translate(0, 0, 0.18)],
    ["plastic", box(0.07, 0.26, 0.24, 0.08).translate(0, 0, 0.4)],
  ];
}

/** Injakan kaki karet beralur, dari sisi motor ke luar. */
export function createPeg([x, y, z]: Triple, length: number, side: Side): Item[] {
  const ribs = Array.from({ length: Math.floor(length / 0.14) }, (_, i): Item => [
    "rubber",
    turned([[0.1, 0], [0.15, 0.015], [0.15, 0.09], [0.1, 0.105]], 16).translate(0, 0, 0.14 * i + 0.1),
  ]);
  return moved(
    [["steel", turned([[0, 0], [0.09, 0], [0.09, 0.1], [0.11, 0.1], [0.11, length], [0.14, length + 0.02], [0.14, length + 0.07], [0, length + 0.07]], 16)], ...ribs],
    (shape) => shape.scale(1, 0.85, side).translate(x, y, z),
  );
}

/** Lubang angin: beberapa celah sejajar di sebuah lempeng. */
export function createVent(width: number, height: number, slots: number, depth: number) {
  const shape = roundedShape([[-width / 2, -height / 2], [width / 2, -height / 2], [width / 2, height / 2], [-width / 2, height / 2]], 0.08);
  const gap = height / (slots + 0.6);
  for (let i = 0; i < slots; i++) {
    const y = -height / 2 + gap * (i + 0.8);
    shape.holes.push(roundedShape([[-width * 0.4, y - gap * 0.24], [-width * 0.4, y + gap * 0.24], [width * 0.4, y + gap * 0.24], [width * 0.4, y - gap * 0.24]], 0.03));
  }
  return plate(shape, 0, depth, 0.01);
}
