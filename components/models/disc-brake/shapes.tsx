import {
  CatmullRomCurve3,
  CylinderGeometry,
  Path,
  Shape,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { Motor } from "@/generated/prisma/enums";
import { type Finish, Solid } from "@/components/viewer/finish";
import { arcBand, around, circleHole, hexagon, LATHE_SIDE, plate, roundedShape, threadProfile, turned } from "@/components/viewer/geometry";

// BELUM DIVERIFIKASI: bentuk dan proporsi disederhanakan, bukan ukuran asli.
// Sumbu z searah poros roda. Sisi luar motor, tempat piston, ada di z positif.
// Bentuk kaliper dan kampas digambar terhadap titik tengah kampas.

const TAU = Math.PI * 2;
export const DISC_RADIUS = 1.6;
/** Lubang pin dan baut, diukur dari titik tengah kampas. */
export const PIN_X = 0.41;
export const BOLT_POSITION = { x: 0.31, y: 0.7 };

type DiscStyle = {
  /** Jarak tiap baris lubang dari poros. */
  holeRows: readonly number[];
  /** Geseran tiap baris lubang, dalam radian. */
  slant: number;
  arms: number;
  /** Banyaknya lekukan di tepi luar. Kosong berarti tepinya bulat. */
  waves?: number;
};

export const DISC_STYLES: Record<Motor, DiscStyle> = {
  MATIC: { holeRows: [1.1, 1.24, 1.38, 1.5], slant: 0.075, arms: 5 },
  MANUAL: { holeRows: [1.16, 1.42], slant: 0.22, arms: 4 },
  KOPLING: { holeRows: [1.1, 1.22, 1.34, 1.46], slant: -0.1, arms: 7, waves: 14 },
};

function createDiscRing({ holeRows, slant, waves }: DiscStyle, thickness: number) {
  const shape = new Shape();
  if (waves) {
    const edge = Array.from({ length: waves * 16 }, (_, i) => (i / (waves * 16)) * TAU);
    shape.setFromPoints(
      edge.map((angle) => {
        const radius = DISC_RADIUS - 0.03 + 0.03 * Math.cos(angle * waves);
        return new Vector2(Math.cos(angle) * radius, Math.sin(angle) * radius);
      }),
    );
  } else {
    shape.absarc(0, 0, DISC_RADIUS, 0, TAU, false);
  }
  shape.holes.push(new Path().absarc(0, 0, 0.98, 0, TAU, true));
  for (let group = 0; group < 14; group++) {
    holeRows.forEach((radius, i) => {
      const angle = (group / 14) * TAU + i * slant;
      shape.holes.push(circleHole([Math.cos(angle) * radius, Math.sin(angle) * radius], 0.042, 14));
    });
  }
  return plate(shape, -thickness / 2, thickness / 2, 0.008, 64);
}

function createDiscCarrier({ arms }: DiscStyle) {
  const shape = new Shape();
  shape.absarc(0, 0, 1.02, 0, TAU, false);
  shape.holes.push(new Path().absarc(0, 0, 0.32, 0, TAU, true));
  for (let i = 0; i < arms; i++) {
    const center = (i / arms) * TAU;
    shape.holes.push(circleHole([Math.cos(center) * 0.45, Math.sin(center) * 0.45], 0.05));

    const from = center + 0.24;
    const to = center + TAU / arms - 0.24;
    shape.holes.push(
      new Path()
        .absarc(0, 0, 0.9, to, from, true)
        .absarc(0, 0, 0.58, from + 0.06, to - 0.06, false)
        .closePath(),
    );
  }
  return plate(shape, -0.035, 0.075, 0.01, 40);
}

const rivet = turned([[0, -0.1], [0.045, -0.1], [0.06, -0.085], [0.06, 0.085], [0.045, 0.1], [0, 0.1]], 20);

/** Cakram aus dibuat lebih tipis daripada ukuran aslinya, karena selisih setengah milimeter tidak akan terlihat. */
export function createDisc(style: DiscStyle, isWorn = false) {
  const ring = createDiscRing(style, isWorn ? 0.055 : 0.1);
  const carrier = createDiscCarrier(style);
  const rivets = Array.from({ length: style.arms }, (_, i) => (i / style.arms) * TAU);

  return function Disc() {
    return (
      <>
        <Solid geometry={ring} finish={isWorn ? "scoredMetal" : "brushedMetal"} />
        <Solid geometry={carrier} finish="darkSteel" />
        {rivets.map((angle) => (
          <Solid
            key={angle}
            geometry={rivet}
            finish="steel"
            position={[Math.cos(angle) * 0.97, Math.sin(angle) * 0.97, 0]}
          />
        ))}
      </>
    );
  };
}

export const Disc = createDisc(DISC_STYLES.MATIC);

function createPistonHousing() {
  const shape = roundedShape(
    [[-0.36, -0.34], [-0.2, -0.5], [0.5, -0.5], [0.6, -0.38], [0.6, 0.38], [0.5, 0.5], [-0.2, 0.5], [-0.36, 0.34]],
    0.1,
  );
  shape.holes.push(circleHole([0, 0], 0.265, 48));
  return plate(shape, 0.25, 0.66, 0.035);
}

function createFingers() {
  const shape = roundedShape(
    [
      [0.6, -0.42], [-0.26, -0.42], [-0.32, -0.36], [-0.32, -0.12], [0.08, -0.12],
      [0.08, 0.12], [-0.32, 0.12], [-0.32, 0.36], [-0.26, 0.42], [0.6, 0.42],
    ],
    0.05,
  );
  return plate(shape, -0.42, -0.225, 0.025);
}

function createLug(side: 1 | -1) {
  const shape = roundedShape(
    [[0.08, 0.42 * side], [0.54, 0.42 * side], [0.5, 0.86 * side], [0.12, 0.86 * side]],
    0.14,
  );
  shape.holes.push(circleHole([BOLT_POSITION.x, BOLT_POSITION.y * side], 0.075));
  return plate(shape, 0.36, 0.54, 0.02);
}

const pistonHousing = createPistonHousing();
const fingers = createFingers();
const lugs = [createLug(1), createLug(-1)];
const bridge = new RoundedBoxGeometry(0.22, 0.26, 1.08, 3, 0.05);
const cylinderCap = turned([
  [0.37, 0.62], [0.37, 0.8], [0.33, 0.86], [0.2, 0.86], [0.18, 0.83], [0, 0.83],
]);
const capPlug = hexagon(0.1, 0.82, 0.9);
const boot = turned(
  Array.from({ length: 11 }, (_, i): [number, number] => [i % 2 === 0 ? 0.08 : 0.112, 0.12 + i * 0.024]),
  28,
);
const nippleHex = new CylinderGeometry(0.055, 0.055, 0.07, 6);
const nippleCap = new CylinderGeometry(0.038, 0.048, 0.13, 20);
const hoseFitting = turned([[0, 0.66], [0.09, 0.66], [0.1, 0.7], [0.1, 0.78], [0.09, 0.8], [0, 0.8]], 28);
const hoseBolt = hexagon(0.065, 0.78, 0.87);
const hose = new TubeGeometry(
  new CatmullRomCurve3([
    new Vector3(0.44, -0.3, 0.73),
    new Vector3(0.58, -0.5, 0.74),
    new Vector3(0.66, -0.8, 0.7),
    new Vector3(0.62, -1.08, 0.6),
  ]),
  32,
  0.05,
  14,
);

export function createCaliperBody(finish: Finish) {
  return function CaliperBody() {
    return (
      <>
        <Solid geometry={pistonHousing} finish={finish} />
        <Solid geometry={cylinderCap} finish={finish} side={LATHE_SIDE} />
        <Solid geometry={capPlug} finish="darkSteel" flatShading />
        <Solid geometry={fingers} finish={finish} />
        {[-0.29, 0.29].map((y) => (
          <Solid key={y} geometry={bridge} finish={finish} position={[0.49, y, 0.12]} />
        ))}
        {lugs.map((lug, i) => (
          <Solid key={i} geometry={lug} finish={finish} />
        ))}
        {[1, -1].map((side) => (
          <Solid
            key={side}
            geometry={boot}
            finish="rubber"
            side={LATHE_SIDE}
            position={[BOLT_POSITION.x, BOLT_POSITION.y * side, 0]}
          />
        ))}
        <Solid geometry={nippleHex} finish="steel" flatShading position={[-0.12, 0.53, 0.46]} />
        <Solid geometry={nippleCap} finish="rubber" position={[-0.12, 0.63, 0.46]} />
        <group position={[0.44, -0.3, 0]}>
          <Solid geometry={hoseFitting} finish="steel" />
          <Solid geometry={hoseBolt} finish="darkSteel" flatShading />
        </group>
        <Solid geometry={hose} finish="rubber" />
      </>
    );
  };
}

export const CaliperBody = createCaliperBody("castMetal");

const pistonCup = turned([
  [0, 0.07], [0.17, 0.07], [0.17, -0.15], [0.19, -0.17], [0.235, -0.17], [0.247, -0.158],
  [0.247, -0.11], [0.236, -0.1], [0.236, -0.075], [0.247, -0.065], [0.247, 0.155], [0.235, 0.17], [0, 0.17],
]);

export function Piston() {
  return <Solid geometry={pistonCup} finish="chrome" side={LATHE_SIDE} />;
}

const fluidSeal = turned([[0.247, 0.02], [0.292, 0.02], [0.292, 0.075], [0.247, 0.075], [0.247, 0.02]]);
const dustSeal = turned([[0.247, -0.075], [0.28, -0.075], [0.28, -0.045], [0.247, -0.045], [0.247, -0.075]]);

export function PistonSeal() {
  return (
    <>
      <Solid geometry={fluidSeal} finish="rubber" side={LATHE_SIDE} />
      <Solid geometry={dustSeal} finish="rubber" side={LATHE_SIDE} />
    </>
  );
}

export function RustyPiston() {
  return <Solid geometry={pistonCup} finish="rust" side={LATHE_SIDE} />;
}

const SEAL_CRACKS = 9;
const crackedSeal = plate(
  around(SEAL_CRACKS).map((start) => arcBand(0.247, 0.292, start + 0.03, start + TAU / SEAL_CRACKS - 0.03)),
  0.02,
  0.075,
  0.004,
);

export function CrackedSeal() {
  return (
    <>
      <Solid geometry={crackedSeal} finish="driedRubber" />
      <Solid geometry={dustSeal} finish="driedRubber" side={LATHE_SIDE} />
    </>
  );
}

function createPadPlate() {
  const shape = roundedShape(
    [
      [-0.3, -0.4], [-0.12, -0.48], [-0.12, -0.57], [0.1, -0.57], [0.1, -0.49], [0.3, -0.45],
      [0.3, -0.16], [0.5, -0.12], [0.5, 0.12], [0.3, 0.16],
      [0.3, 0.45], [0.1, 0.49], [0.1, 0.57], [-0.12, 0.57], [-0.12, 0.48], [-0.3, 0.4],
    ],
    0.045,
  );
  shape.holes.push(circleHole([PIN_X, 0], 0.052));
  return plate(shape, 0.15, 0.21, 0.008);
}

/** Tebal bahan gesek di model untuk tiap milimeter aslinya. */
const LINING_PER_MM = 0.023;
/** Letak pelat tempat bahan geseknya menempel. */
const LINING_BASE = 0.152;
export const PAD_BACK = 0.21;
/** Alur batas aus tidak sampai ke pelat, jadi hilang saat kampas tinggal setipis ini. */
const WEAR_LIMIT_MM = 1;
const NEW_PAD_MM = 4;
export const USED_PAD_MM = 2;

export const padSurface = (thicknessMm: number) => LINING_BASE - thicknessMm * LINING_PER_MM;

function createLining(thicknessMm: number) {
  const halves = [1, -1].map((side) =>
    roundedShape(
      [[-0.27, 0.03 * side], [0.26, 0.03 * side], [0.26, 0.43 * side], [-0.1, 0.45 * side], [-0.27, 0.38 * side]],
      0.03,
    ),
  );
  const worn = roundedShape([[-0.27, -0.38], [-0.1, -0.45], [0.26, -0.43], [0.26, 0.43], [-0.1, 0.45], [-0.27, 0.38]], 0.03);
  const grooveDepth = Math.min(thicknessMm, WEAR_LIMIT_MM);
  return {
    base: plate(worn, padSurface(grooveDepth), LINING_BASE, 0.004),
    halves: thicknessMm > WEAR_LIMIT_MM ? plate(halves, padSurface(thicknessMm), LINING_BASE, 0.006) : null,
  };
}

const padPlate = createPadPlate();
const newLining = createLining(NEW_PAD_MM);

/** `side` 1 untuk kampas luar (sisi piston), -1 untuk kampas dalam (sisi roda). */
export function createPad(side: 1 | -1, thicknessMm = USED_PAD_MM) {
  const usedLining = createLining(thicknessMm);

  return function Pad({ isNew }: { isNew: boolean }) {
    const { base, halves } = isNew ? newLining : usedLining;
    return (
      <group scale={[1, 1, side]}>
        <Solid geometry={padPlate} finish="steel" />
        <Solid geometry={base} finish="friction" />
        {halves && <Solid geometry={halves} finish="friction" />}
      </group>
    );
  };
}

export const OuterPad = createPad(1);
export const InnerPad = createPad(-1);

const padPin = turned(
  [
    [0, 0.75], [0.042, 0.75], [0.042, 0.82], [0.072, 0.82], [0.08, 0.81], [0.08, 0.71], [0.07, 0.7],
    ...threadProfile(0.05, 0.69, 0.5),
    [0.042, 0.49], [0.042, -0.36], [0.033, -0.365], [0.033, -0.395], [0.042, -0.4], [0.042, -0.45], [0.03, -0.47], [0, -0.47],
  ],
  24,
);

export function PadPin() {
  return <Solid geometry={padPin} finish="chrome" side={LATHE_SIDE} />;
}

const boltHead = hexagon(0.115, 0.58, 0.69);
const boltShank = turned(
  [[0, 0.585], [0.148, 0.585], [0.152, 0.57], [0.152, 0.55], [0.064, 0.55], [0.064, 0.36], ...threadProfile(0.064, 0.35, 0), [0, -0.01]],
  28,
);

export function CaliperBolt() {
  return (
    <>
      <Solid geometry={boltHead} finish="darkSteel" flatShading />
      <Solid geometry={boltShank} finish="darkSteel" side={LATHE_SIDE} />
    </>
  );
}
