import { Shape } from "three";
import { Solid } from "@/components/viewer/finish";
import {
  arcBand,
  circleHole,
  coil,
  hexagon,
  LATHE_SIDE,
  plate,
  roundedShape,
  threadProfile,
  tube,
  turned,
} from "@/components/viewer/geometry";

// BELUM DIVERIFIKASI: bentuk dan proporsi disederhanakan, bukan ukuran asli.
// Sumbu z searah poros roda. Panel rem dan lengannya ada di z positif.

const TAU = Math.PI * 2;
/** Jarak pin jangkar (di atas) dan nok (di bawah) dari poros roda. */
export const PIVOT_Y = 0.95;
const PIVOT_RADIUS = 0.13;
/** Lubang pengait per di sepatu rem. */
const SPRING_POINT = { x: 0.62, y: 0.6 };

const drumBody = turned(
  [
    [0.24, -0.62], [0.42, -0.62], [0.46, -0.58], [0.46, -0.44], [1.3, -0.44], [1.44, -0.38], [1.48, -0.3],
    ...[-0.24, -0.1, 0.04].flatMap((z): [number, number][] => [
      [1.48, z], [1.56, z + 0.01], [1.56, z + 0.05], [1.48, z + 0.06],
    ]),
    [1.48, 0.2], [1.55, 0.22], [1.57, 0.24], [1.57, 0.33], [1.55, 0.35], [1.37, 0.35], [1.335, 0.32], [1.335, -0.27],
    [1.29, -0.32], [0.52, -0.32], [0.46, -0.27], [0.46, -0.06], [0.43, -0.03], [0.24, -0.03], [0.24, -0.62],
  ],
  96,
);
const drumFace = turned([[1.325, 0.3], [1.325, -0.26]], 96);
const drumBearing = turned(
  [[0.18, -0.09], [0.4, -0.09], [0.4, -0.02], [0.35, -0.01], [0.33, -0.03], [0.26, -0.03], [0.24, -0.01], [0.18, -0.02], [0.18, -0.09]],
  40,
);

export function Drum() {
  return (
    <>
      <Solid geometry={drumBody} finish="castMetal" side={LATHE_SIDE} />
      <Solid geometry={drumFace} finish="steel" side={LATHE_SIDE} />
      <Solid geometry={drumBearing} finish="chrome" side={LATHE_SIDE} />
    </>
  );
}

function createShoeWeb() {
  const outer = 1.17;
  const inner = 0.82;
  const shape = new Shape()
    .absarc(0, 0, outer, -1.4, 1.4, false)
    .lineTo(PIVOT_RADIUS, PIVOT_Y)
    .absarc(0, 0, inner, 1.22, -1.22, true)
    .lineTo(PIVOT_RADIUS, -PIVOT_Y)
    .closePath();
  for (const y of [SPRING_POINT.y, -SPRING_POINT.y]) {
    shape.holes.push(circleHole([SPRING_POINT.x + 0.1, y], 0.05));
  }
  return plate(shape, -0.04, 0.04, 0.008, 40);
}

const shoeWeb = createShoeWeb();
const shoeTable = plate(arcBand(1.15, 1.2, -1.12, 1.12), -0.24, 0.24, 0.008, 40);
const shoeLining = plate(arcBand(1.2, 1.29, -0.96, 0.96), -0.23, 0.23, 0.012, 40);

/** Satu sepatu rem di sisi kanan. Yang kiri adalah bentuk sama yang diputar. */
export function Shoe() {
  return (
    <>
      <Solid geometry={shoeWeb} finish="steel" />
      <Solid geometry={shoeTable} finish="steel" />
      <Solid geometry={shoeLining} finish="friction" />
    </>
  );
}

const springCoil = coil(0.085, 0.78, 13, 0.022).rotateY(Math.PI / 2);
const springHooks = [1, -1].map((side) =>
  tube(
    [[0.39 * side, 0.085, 0], [0.47 * side, 0.03, 0], [0.62 * side, 0, 0.02], [0.72 * side, 0, 0.05], [0.72 * side, 0, -0.07]],
    0.022,
    20,
  ),
);

export function ReturnSpring() {
  return (
    <>
      <Solid geometry={springCoil} finish="chrome" />
      {springHooks.map((hook, i) => (
        <Solid key={i} geometry={hook} finish="chrome" />
      ))}
    </>
  );
}

function createSpline() {
  const teeth = 18;
  const shape = new Shape();
  for (let i = 0; i < teeth * 2; i++) {
    const angle = (i / (teeth * 2)) * TAU;
    const radius = i % 2 === 0 ? 0.1 : 0.082;
    const [x, y] = [Math.cos(angle) * radius, Math.sin(angle) * radius];
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  return plate(shape.closePath(), 0.7, 1, 0.006);
}

const camLobe = plate(
  roundedShape([[-0.13, -0.21], [0.13, -0.21], [0.13, 0.21], [-0.13, 0.21]], 0.07),
  -0.2,
  0.2,
  0.02,
);
const camShaft = turned([[0, 0.18], [0.17, 0.18], [0.17, 0.26], [0.1, 0.28], [0.1, 0.72], [0, 0.72]], 32);
const camSpline = createSpline();

export function Cam() {
  return (
    <>
      <Solid geometry={camLobe} finish="steel" />
      <Solid geometry={camShaft} finish="chrome" />
      <Solid geometry={camSpline} finish="steel" />
    </>
  );
}

function createPanelPlate() {
  const shape = new Shape().absarc(0, 0, 1.31, 0, TAU, false);
  shape.holes.push(circleHole([0, 0], 0.2, 40), circleHole([0, -PIVOT_Y], 0.11, 24));
  return plate(shape, 0.38, 0.47, 0.02, 72);
}

const panelPlate = createPanelPlate();
const panelRim = turned([[1.24, 0.42], [1.3, 0.42], [1.3, 0.55], [1.24, 0.55], [1.24, 0.42]], 96);
const panelHub = turned(
  [[0.2, 0.2], [0.34, 0.2], [0.36, 0.24], [0.36, 0.6], [0.33, 0.64], [0.2, 0.64], [0.2, 0.2]],
  48,
);
const camBoss = turned([[0.11, 0.3], [0.2, 0.3], [0.2, 0.56], [0.17, 0.6], [0.11, 0.6], [0.11, 0.3]], 32);
const panelRib = plate(roundedShape([[0.34, -0.035], [1.26, -0.035], [1.26, 0.035], [0.34, 0.035]], 0.02), 0.45, 0.54, 0.012);
const anchorPin = turned(
  [[0, -0.2], [0.1, -0.2], [PIVOT_RADIUS, -0.17], [PIVOT_RADIUS, 0.3], [0.19, 0.32], [0.19, 0.4], [0, 0.4]],
  32,
);
const RIB_ANGLES = [0, 1, 2, 3, 4, 5, 6].map((i) => -Math.PI / 2 + ((i + 1) / 8) * TAU);

export function BrakePanel() {
  return (
    <>
      <Solid geometry={panelPlate} finish="castMetal" />
      <Solid geometry={panelRim} finish="castMetal" side={LATHE_SIDE} />
      <Solid geometry={panelHub} finish="castMetal" side={LATHE_SIDE} />
      <Solid geometry={camBoss} finish="castMetal" side={LATHE_SIDE} position={[0, -PIVOT_Y, 0]} />
      {RIB_ANGLES.map((angle) => (
        <Solid key={angle} geometry={panelRib} finish="castMetal" rotation={[0, 0, angle]} />
      ))}
      <Solid geometry={anchorPin} finish="chrome" position={[0, PIVOT_Y, 0]} />
    </>
  );
}

function createIndicator() {
  const shape = roundedShape(
    [[-0.17, -0.12], [0, -0.2], [0.17, -0.12], [0.17, 0.12], [0.07, 0.2], [0, 0.5], [-0.07, 0.2], [-0.17, 0.12]],
    0.05,
  );
  shape.holes.push(circleHole([0, 0], 0.1, 24));
  return plate(shape, 0.63, 0.67, 0.008);
}

const indicator = createIndicator();

export function WearIndicator() {
  return <Solid geometry={indicator} finish="steel" />;
}

const ARM_LENGTH = 1.02;
/** Ujung bawah lengan, tempat batang rem menembus, diukur dari poros nok. */
export const ARM_TIP = { x: -0.16, y: -ARM_LENGTH };

function createArm() {
  const shape = roundedShape(
    [[-0.2, 0.2], [0.2, 0.2], [0.2, -0.16], [ARM_TIP.x + 0.12, ARM_TIP.y - 0.02], [ARM_TIP.x + 0.08, ARM_TIP.y - 0.14], [ARM_TIP.x - 0.08, ARM_TIP.y - 0.14], [ARM_TIP.x - 0.12, ARM_TIP.y], [-0.2, -0.16]],
    0.09,
  );
  shape.holes.push(circleHole([0, 0], 0.1, 24), circleHole([ARM_TIP.x, ARM_TIP.y], 0.06));
  return plate(shape, 0.74, 0.86, 0.02);
}

const arm = createArm();
const armPivot = turned([[0, 0.68], [0.09, 0.68], [0.09, 0.98], [0.07, 1], [0, 1]], 24);
const pinchBolt = hexagon(0.075, -0.32, -0.23).rotateY(Math.PI / 2);
const pinchShank = turned([[0, -0.24], [0.045, -0.24], ...threadProfile(0.045, -0.2, 0.32), [0, 0.32]], 16).rotateY(Math.PI / 2);

export function BrakeArm() {
  return (
    <>
      <Solid geometry={arm} finish="steel" />
      <Solid geometry={armPivot} finish="chrome" position={[ARM_TIP.x, ARM_TIP.y, 0]} />
      <group position={[0, 0.13, 0.8]}>
        <Solid geometry={pinchBolt} finish="darkSteel" flatShading />
        <Solid geometry={pinchShank} finish="darkSteel" />
      </group>
    </>
  );
}

// Batang rem dan mur penyetel digambar searah sumbu z, dengan lengan rem di titik nol.
const rod = turned([[0, -1.1], [0.036, -1.1], [0.036, -0.14], ...threadProfile(0.04, -0.13, 0.62), [0.03, 0.64], [0, 0.64]], 16);
const adjuster = turned(
  [[0.036, 0.1], [0.075, 0.1], [0.12, 0.16], [0.13, 0.2], [0.13, 0.36], [0.11, 0.4], [0.036, 0.4]],
  8,
);
const rodSpring = coil(0.085, 0.4, 7, 0.016).translate(0, 0, -0.32);
const cableSleeve = turned([[0, -1.5], [0.06, -1.5], [0.06, -1.12], [0.075, -1.1], [0.075, -0.98], [0, -0.98]], 20);

export function Adjuster() {
  return (
    <>
      <Solid geometry={rod} finish="chrome" />
      <Solid geometry={adjuster} finish="darkSteel" flatShading />
      <Solid geometry={rodSpring} finish="chrome" />
      <Solid geometry={cableSleeve} finish="rubber" />
    </>
  );
}
