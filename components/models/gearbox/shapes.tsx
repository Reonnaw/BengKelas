import { Shape, Vector3 } from "three";
import { LoftGeometry } from "three/addons/geometries/LoftGeometry.js";
import { Solid } from "@/components/viewer/finish";
import {
  arcBand,
  around,
  circleHole,
  LATHE_SIDE,
  plate,
  roundedShape,
  threadProfile,
  toothedWheel,
  tube,
  turned,
} from "@/components/viewer/geometry";

// BELUM DIVERIFIKASI: transmisi 4 kecepatan yang disederhanakan, bukan ukuran asli.
// Sumbu z searah poros. Ujung kopling ada di z negatif, ujung gir depan di z positif.
// Tiap bentuk digambar terhadap porosnya sendiri. Letak giginya di poros ditulis di model.ts.

const TAU = Math.PI * 2;
/** Jarak poros primer dan poros sekunder. */
export const SHAFT_DISTANCE = 1.5;
/** Jumlah gigi setiap pasangan selalu 46, supaya jarak porosnya sama. */
const TEETH = {
  first: { main: 13, counter: 33 },
  second: { main: 18, counter: 28 },
  third: { main: 22, counter: 24 },
  fourth: { main: 26, counter: 20 },
};
const TOOTH_SIZE = (SHAFT_DISTANCE * 2) / 46;
const HALF_WIDTH = 0.17;

type OnShaft = "main" | "counter";

const radiusOf = (teeth: number) => (teeth * TOOTH_SIZE) / 2;

/** Diputar supaya gigi poros primer masuk ke sela gigi poros sekunder yang ada di atasnya. */
function createRim(teeth: number, shaft: OnShaft, hole: number) {
  const turn = shaft === "main" ? TAU / 4 - Math.PI / teeth : -TAU / 4;
  return plate(toothedWheel(radiusOf(teeth), teeth, hole, TOOTH_SIZE * 1.9), -HALF_WIDTH, HALF_WIDTH, 0.012).rotateZ(turn);
}

/** Badan gigi di antara pinggiran dan lubang poros. Gigi bebas berlubang untuk tonjolan pengunci. */
function createWeb(radius: number, hole: number, hasSlots: boolean) {
  const shape = new Shape().absarc(0, 0, radius, 0, TAU, false);
  shape.holes.push(circleHole([0, 0], hole, 32));
  if (hasSlots) {
    for (const angle of around(4)) shape.holes.push(arcBand(0.34, 0.52, angle - 0.42, angle + 0.42));
  }
  return plate(shape, -0.11, 0.11, 0.01, 24);
}

const bushing = turned([[0.215, -0.19], [0.29, -0.19], [0.29, 0.19], [0.215, 0.19], [0.215, -0.19]], 36);

/** Gigi yang berputar bebas di porosnya sampai dikunci gigi geser. */
function createFreeGear(teeth: number, shaft: OnShaft) {
  const rimHole = Math.max(radiusOf(teeth) - 0.18, 0.54);
  const [rim, web] = [createRim(teeth, shaft, rimHole), createWeb(rimHole + 0.01, 0.25, true)];

  return function FreeGear() {
    return (
      <>
        <Solid geometry={rim} finish="steel" />
        <Solid geometry={web} finish="darkSteel" />
        <Solid geometry={bushing} finish="chrome" side={LATHE_SIDE} />
      </>
    );
  };
}

export const FirstGear = createFreeGear(TEETH.first.counter, "counter");
export const SecondGear = createFreeGear(TEETH.second.counter, "counter");
export const ThirdGear = createFreeGear(TEETH.third.main, "main");
export const FourthGear = createFreeGear(TEETH.fourth.main, "main");

/** Tonjolan yang masuk ke lubang gigi bebas di sebelahnya. */
const dogs = plate(around(4).map((angle) => arcBand(0.36, 0.5, angle - 0.26, angle + 0.26)), -0.3, 0.3, 0.02, 10);
const splineBore = plate(toothedWheel(0.29, 14, 0.2, 0.07), -0.2, 0.2, 0.01);
/** Leher beralur tempat garpu pemindah mencengkeram. */
const collar = turned(
  [[0.24, 0.14], [0.53, 0.14], [0.53, 0.2], [0.43, 0.22], [0.43, 0.36], [0.53, 0.38], [0.53, 0.44], [0.51, 0.46], [0.24, 0.46], [0.24, 0.14]],
  64,
);

/** Gigi yang berputar bersama porosnya, tetapi bisa bergeser ke kiri dan ke kanan. */
function createSlidingGear(teeth: number, shaft: OnShaft, collarSide: 1 | -1) {
  const rim = createRim(teeth, shaft, 0.26);

  return function SlidingGear() {
    return (
      <>
        <Solid geometry={rim} finish="steel" />
        <Solid geometry={dogs} finish="steel" />
        <Solid geometry={splineBore} finish="darkSteel" />
        <Solid geometry={collar} finish="chrome" side={LATHE_SIDE} scale={[1, 1, collarSide]} />
      </>
    );
  };
}

/** Jarak alur garpu dari tengah gigi geser. */
export const COLLAR_OFFSET = 0.29;
export const MainSlidingGear = createSlidingGear(TEETH.second.main, "main", -1);
export const CounterSlidingGear = createSlidingGear(TEETH.third.counter, "counter", 1);

/** Letak setiap pasangan gigi di sepanjang poros. */
export const PAIR_AT = { first: -1.35, third: -0.45, second: 0.45, fourth: 1.35 };

const spline = (from: number, to: number) => plate(toothedWheel(0.215, 14, 0.1, 0.05), from, to, 0.01);
const mainCore = turned(
  [[0, -2.56], [0.1, -2.56], ...threadProfile(0.12, -2.54, -2.4), [0.14, -2.4], [0.14, -2.37], [0.19, -2.34], [0.19, 2.2], [0.17, 2.24], [0, 2.24]],
  36,
);
const mainClutchSpline = spline(-2.36, -2.16);
const mainSlideSpline = spline(PAIR_AT.second - 0.42, PAIR_AT.second + 0.42);
const mainFixedGear = createRim(TEETH.first.main, "main", 0.16).translate(0, 0, PAIR_AT.first);

export function MainShaft() {
  return (
    <>
      <Solid geometry={mainCore} finish="chrome" side={LATHE_SIDE} />
      <Solid geometry={mainClutchSpline} finish="steel" />
      <Solid geometry={mainSlideSpline} finish="steel" />
      <Solid geometry={mainFixedGear} finish="steel" />
    </>
  );
}

const counterCore = turned([[0, -2.24], [0.17, -2.24], [0.19, -2.2], [0.19, 2.48], [0.16, 2.52], [0, 2.52]], 36);
const counterSlideSpline = spline(PAIR_AT.third - 0.42, PAIR_AT.third + 0.42);
const counterSprocketSpline = spline(2.18, 2.46);
const counterFixedGear = createRim(TEETH.fourth.counter, "counter", 0.16).translate(0, 0, PAIR_AT.fourth);
const retainingRing = turned([[0.18, -0.015], [0.26, -0.015], [0.26, 0.015], [0.18, 0.015], [0.18, -0.015]], 32);

export function CounterShaft() {
  return (
    <>
      <Solid geometry={counterCore} finish="chrome" side={LATHE_SIDE} />
      <Solid geometry={counterSlideSpline} finish="steel" />
      <Solid geometry={counterSprocketSpline} finish="steel" />
      <Solid geometry={counterFixedGear} finish="steel" />
      <Solid geometry={retainingRing} finish="darkSteel" side={LATHE_SIDE} position={[0, 0, PAIR_AT.first - 0.22]} />
    </>
  );
}

const outerRace = turned([[0.36, -0.12], [0.44, -0.12], [0.45, -0.11], [0.45, 0.11], [0.44, 0.12], [0.36, 0.12], [0.35, 0], [0.36, -0.12]], 56);
const innerRace = turned([[0.19, -0.12], [0.26, -0.12], [0.27, 0], [0.26, 0.12], [0.19, 0.12], [0.19, -0.12]], 48);
const ball = turned(
  Array.from({ length: 11 }, (_, i): [number, number] => {
    const angle = (i / 10 - 0.5) * Math.PI;
    return [Math.cos(angle) * 0.055, Math.sin(angle) * 0.055];
  }),
  16,
);

export function Bearing() {
  return (
    <>
      <Solid geometry={outerRace} finish="chrome" side={LATHE_SIDE} />
      <Solid geometry={innerRace} finish="chrome" side={LATHE_SIDE} />
      {around(9).map((angle) => (
        <Solid key={angle} geometry={ball} finish="steel" position={[Math.cos(angle) * 0.31, Math.sin(angle) * 0.31, 0]} />
      ))}
    </>
  );
}

const DRUM = { radius: 0.46, half: 0.86, grooveDepth: 0.12, grooveHalf: 0.075 };
/** Letak alur tromol, dihitung dari tengah. Pin garpu berjalan di dalamnya. */
export const GROOVE_AT = 0.36;

/** Alurnya berkelok, jadi garpu ikut bergeser saat tromol berputar. */
function createDrum() {
  const step = (value: number) => Math.min(Math.max(value * 2.4, -1), 1) * 0.12;
  const grooves = [
    (angle: number) => -GROOVE_AT + step(Math.sin(angle)),
    (angle: number) => GROOVE_AT + step(Math.cos(angle)),
  ];
  const sections = around(97).map((_, i) => {
    const angle = (i / 96) * TAU;
    const { radius, half, grooveDepth, grooveHalf } = DRUM;
    const cuts = grooves.flatMap((groove): [number, number][] => {
      const [from, to] = [groove(angle) - grooveHalf, groove(angle) + grooveHalf];
      return [[radius, from], [radius - grooveDepth, from], [radius - grooveDepth, to], [radius, to]];
    });
    const profile: [number, number][] = [[0.12, -half], [radius - 0.02, -half], [radius, -half + 0.02], ...cuts, [radius, half - 0.02], [radius - 0.02, half], [0.12, half]];
    return profile.map(([reach, z]) => new Vector3(Math.cos(angle) * reach, Math.sin(angle) * reach, z));
  });
  return new LoftGeometry(sections);
}

const drum = createDrum();
const drumShaft = turned([[0, -1.25], [0.12, -1.25], [0.12, 1.2], [0, 1.2]], 28);
const star = plate(
  roundedShape(around(10, TAU / 20).map((angle, i) => {
    const reach = i % 2 === 0 ? 0.44 : 0.3;
    return [Math.cos(angle) * reach, Math.sin(angle) * reach];
  }), 0.1),
  -1.08,
  -0.96,
  0.012,
);
const starPin = turned([[0, -1.26], [0.045, -1.26], [0.045, -1.06], [0, -1.06]], 16);

export function ShiftDrum() {
  return (
    <>
      <Solid geometry={drum} finish="steel" side={LATHE_SIDE} flatShading />
      <Solid geometry={drumShaft} finish="chrome" side={LATHE_SIDE} />
      <Solid geometry={star} finish="darkSteel" />
      {around(5).map((angle) => (
        <Solid key={angle} geometry={starPin} finish="chrome" position={[Math.cos(angle) * 0.26, Math.sin(angle) * 0.26, 0]} />
      ))}
    </>
  );
}

type Reach = { along: number; across: number };

/**
 * Garpu yang mencengkeram leher gigi geser. Titik nolnya di porosnya sendiri.
 * `reach` adalah jarak dari poros garpu ke poros gigi, ditulis dalam bidang garpu.
 */
function createFork({ along, across }: Reach, pinSide: 1 | -1) {
  const direction = Math.atan2(across, along);
  const distance = Math.hypot(along, across);
  const claw = arcBand(0.44, 0.6, Math.PI - 1.75, Math.PI + 1.75);
  const arm = roundedShape([[-0.16, -0.13], [0, -0.17], [distance - 0.5, -0.24], [distance - 0.5, 0.24], [0, 0.17], [-0.16, 0.13]], 0.06);
  const clawGeometry = plate(claw, -0.055, 0.055, 0.012, 28).translate(distance, 0, 0).rotateZ(direction);
  const armGeometry = plate(arm, -0.045, 0.045, 0.012).rotateZ(direction);
  const boss = turned([[0.09, -0.12], [0.17, -0.12], [0.17, 0.34], [0.09, 0.34], [0.09, -0.12]], 32).scale(1, 1, pinSide);
  const pin = turned([[0, 0], [0.06, 0], [0.06, 0.5], [0, 0.5]], 18);

  return function ShiftFork() {
    return (
      <>
        <Solid geometry={clawGeometry} finish="castMetal" />
        <Solid geometry={armGeometry} finish="castMetal" />
        <Solid geometry={boss} finish="castMetal" side={LATHE_SIDE} />
        <Solid geometry={pin} finish="chrome" position={[0, 0.1, 0.2 * pinSide]} rotation={[-TAU / 4, 0, 0]} />
      </>
    );
  };
}

/** Letak poros garpu dan tromol pemindah terhadap titik tengah kedua poros gigi. */
export const FORK_SHAFT = { y: 1.2, z: -1.2 };
export const DRUM_SHAFT = { y: 2.12, z: -1.2 };

export const MainFork = createFork({ along: FORK_SHAFT.z, across: -SHAFT_DISTANCE / 2 - FORK_SHAFT.y }, 1);
export const CounterFork = createFork({ along: FORK_SHAFT.z, across: SHAFT_DISTANCE / 2 - FORK_SHAFT.y }, -1);

const forkRod = turned([[0, -1.3], [0.085, -1.3], [0.09, -1.28], [0.09, 1.28], [0.085, 1.3], [0, 1.3]], 24);

export function ForkRod() {
  return <Solid geometry={forkRod} finish="chrome" side={LATHE_SIDE} />;
}

const spindle = turned([[0, -1.5], [0.1, -1.5], [0.1, 2.5], [0.085, 2.52], [0.085, 2.9], [0, 2.9]], 28);
const pedalSpline = plate(toothedWheel(0.1, 16, 0.04, 0.03), 2.6, 2.9, 0.008);
/** Plat pencakar yang menarik pin tromol setiap kali pedal diinjak. */
const pawlPlate = plate(
  roundedShape([[-0.2, 0.16], [0.2, 0.16], [0.26, -0.3], [0.2, -1.05], [0.34, -1.3], [0.2, -1.4], [0, -1.24], [-0.2, -1.4], [-0.34, -1.3], [-0.2, -1.05], [-0.26, -0.3]], 0.07),
  -1.24,
  -1.17,
  0.01,
).rotateZ(-TAU / 4);
const returnSpring = tube([[-0.1, 0.34, -1], [-0.16, 0.05, -1], [0, -0.16, -1.02], [0.16, 0.05, -1.05], [0, 0.16, -1.08], [-0.13, 0, -1.1], [0.06, 0.34, -1.1]], 0.025, 48);

export function ShiftShaft() {
  return (
    <>
      <Solid geometry={spindle} finish="chrome" side={LATHE_SIDE} />
      <Solid geometry={pedalSpline} finish="steel" />
      <Solid geometry={pawlPlate} finish="darkSteel" />
      <Solid geometry={returnSpring} finish="steel" />
    </>
  );
}
