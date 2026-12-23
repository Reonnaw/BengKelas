import type { BufferGeometry } from "three";
import { Path, Shape } from "three";
import { Solid } from "@/components/viewer/finish";
import {
  circleHole,
  coil,
  hexagon,
  LATHE_SIDE,
  loop,
  plate,
  roundedShape,
  threadProfile,
  tube,
  turned,
} from "@/components/viewer/geometry";

// BELUM DIVERIFIKASI: bentuk dan proporsi disederhanakan, bukan ukuran asli.
// Silinder tegak searah sumbu y. Poros engkol dan noken as searah sumbu z.

const TAU = Math.PI * 2;
export const CRANK_Y = -1.55;
export const CAM_Y = 1.62;
const CRANK_THROW = 0.42;
export const ROD_LENGTH = 1.35;
/** Posisi poros engkol yang digambar, dihitung dari titik mati atas. */
export const CRANK_ANGLE = Math.PI / 6;
/** Rantai keteng ada di sisi z positif. */
const CHAIN_Z = 0.78;
const SPROCKET_RADIUS = { crank: 0.2, cam: 0.4 };

/** Bentuk yang digambar searah sumbu z diputar supaya berdiri searah sumbu y. */
function upright<T extends BufferGeometry>(geometry: T) {
  return geometry.rotateX(-Math.PI / 2) as T;
}

function createSprocket(radius: number, teeth: number, hole: number) {
  const shape = new Shape();
  for (let i = 0; i < teeth; i++) {
    const at = (offset: number, reach: number) => {
      const angle = ((i + offset) / teeth) * TAU;
      return [Math.cos(angle) * reach, Math.sin(angle) * reach] as const;
    };
    if (i === 0) shape.moveTo(...at(0, radius - 0.03));
    else shape.lineTo(...at(0, radius - 0.03));
    shape.lineTo(...at(0.35, radius + 0.035));
    shape.lineTo(...at(0.65, radius + 0.035));
    shape.lineTo(...at(1, radius - 0.03));
  }
  shape.holes.push(circleHole([0, 0], hole, 28));
  return shape;
}

function createCrankWeb() {
  const shape = new Shape()
    .absarc(0, 0, 0.74, Math.PI + 0.25, -0.25, false)
    .lineTo(0.24, CRANK_THROW)
    .absarc(0, CRANK_THROW, 0.24, 0, Math.PI, false)
    .closePath();
  return shape;
}

const crankWebs = [plate(createCrankWeb(), 0.13, 0.3, 0.02, 32), plate(createCrankWeb(), -0.3, -0.13, 0.02, 32)];
const crankPin = turned([[0, -0.32], [0.13, -0.32], [0.13, 0.32], [0, 0.32]], 32);
const crankShaft = turned(
  [
    [0, -1.15], [0.07, -1.15], ...threadProfile(0.075, -1.12, -0.96), [0.1, -0.95], [0.16, -0.62], [0.16, 1.05],
    [0.12, 1.07], [0.12, 1.24], ...threadProfile(0.08, 1.25, 1.42), [0, 1.43],
  ],
  32,
);
const crankSprocket = plate(createSprocket(SPROCKET_RADIUS.crank, 14, 0.15), CHAIN_Z - 0.03, CHAIN_Z + 0.03, 0.006);
const bearing = turned(
  [[0.16, -0.09], [0.22, -0.09], [0.24, -0.06], [0.29, -0.06], [0.31, -0.09], [0.37, -0.09], [0.37, 0.09], [0.31, 0.09], [0.29, 0.06], [0.24, 0.06], [0.22, 0.09], [0.16, 0.09], [0.16, -0.09]],
  48,
);

export function Crankshaft() {
  return (
    <>
      {crankWebs.map((web, i) => (
        <Solid key={i} geometry={web} finish="castMetal" />
      ))}
      <Solid geometry={crankPin} finish="chrome" position={[0, CRANK_THROW, 0]} />
      <Solid geometry={crankShaft} finish="steel" />
      <Solid geometry={crankSprocket} finish="darkSteel" />
      {[-0.46, 0.5].map((z) => (
        <Solid key={z} geometry={bearing} finish="chrome" side={LATHE_SIDE} position={[0, 0, z]} />
      ))}
    </>
  );
}

function createRodEye(y: number, radius: number, hole: number) {
  const shape = new Shape().absarc(0, y, radius, 0, TAU, false);
  shape.holes.push(circleHole([0, y], hole, 32));
  return plate(shape, -0.11, 0.11, 0.015, 32);
}

const rodEyes = [createRodEye(0, 0.24, 0.14), createRodEye(ROD_LENGTH, 0.17, 0.1)];
const rodShank = plate(roundedShape([[-0.15, 0.18], [0.15, 0.18], [0.09, 1.23], [-0.09, 1.23]], 0.03), -0.04, 0.04, 0.01);
const rodEdges = [1, -1].map((side) =>
  plate(roundedShape([[0.15 * side, 0.18], [0.1 * side, 0.18], [0.055 * side, 1.23], [0.095 * side, 1.23]], 0.01), -0.08, 0.08, 0.01),
);

/** Batang piston. Titik nolnya di lubang besar yang memegang poros engkol. */
export function ConnectingRod() {
  return (
    <>
      {[...rodEyes, rodShank, ...rodEdges].map((shape, i) => (
        <Solid key={i} geometry={shape} finish="steel" />
      ))}
    </>
  );
}

const pistonBody = upright(
  turned(
    [
      [0.44, -0.3], [0.5, -0.3], [0.5, 0.1], [0.46, 0.105], [0.46, 0.135], [0.5, 0.14], [0.5, 0.17], [0.46, 0.175],
      [0.46, 0.205], [0.5, 0.21], [0.5, 0.24], [0.46, 0.245], [0.46, 0.275], [0.5, 0.28], [0.5, 0.33], [0.48, 0.35],
      [0, 0.35],
    ],
    72,
  ),
);
const pistonInside = upright(turned([[0.44, -0.3], [0.44, 0.18], [0, 0.18]], 48));
const pistonRing = upright(turned([[0.46, -0.014], [0.512, -0.014], [0.512, 0.014], [0.46, 0.014]], 72));
const wristPin = turned([[0.05, -0.47], [0.1, -0.47], [0.1, 0.47], [0.05, 0.47], [0.05, -0.47]], 28);
const wristPinSeat = turned([[0.1, 0.44], [0.16, 0.44], [0.16, 0.49], [0.1, 0.49]], 32);

export function Piston() {
  return (
    <>
      <Solid geometry={pistonBody} finish="castMetal" side={LATHE_SIDE} />
      <Solid geometry={pistonInside} finish="castMetal" side={LATHE_SIDE} />
      {[0.12, 0.19, 0.26].map((y) => (
        <Solid key={y} geometry={pistonRing} finish="chrome" side={LATHE_SIDE} position={[0, y, 0]} />
      ))}
      <Solid geometry={wristPin} finish="chrome" side={LATHE_SIDE} />
      {[1, -1].map((side) => (
        <Solid key={side} geometry={wristPinSeat} finish="castMetal" side={LATHE_SIDE} scale={[1, 1, side]} />
      ))}
    </>
  );
}

/** Lempeng persegi dengan lubang silinder, terowongan rantai keteng, dan empat lubang baut. */
function createDeck(width: number, bore: number) {
  const shape = roundedShape([[-width, -1], [width, -1], [width, 0.86], [-width, 0.86]], 0.16);
  shape.holes.push(circleHole([0, 0], bore, 56));
  shape.holes.push(
    new Path([...roundedShape([[-0.5, -0.9], [0.5, -0.9], [0.5, -0.68], [-0.5, -0.68]], 0.06).getPoints(4)].reverse()),
  );
  for (const x of [-0.62, 0.62]) {
    for (const y of [-0.52, 0.66]) shape.holes.push(circleHole([x, y], 0.055, 14));
  }
  return shape;
}

const FIN_LEVELS = [-0.42, -0.28, -0.14, 0, 0.14, 0.28, 0.42, 0.56];
const blockFin = upright(plate(createDeck(0.86, 0.6), -0.022, 0.022, 0.008));
const blockDeck = upright(plate(createDeck(0.8, 0.56), -0.05, 0.05, 0.012));
const blockCore = upright(turned([[0.6, -0.62], [0.7, -0.62], [0.7, 0.72], [0.6, 0.72]], 64));
const sleeve = upright(
  turned([[0.515, -0.86], [0.56, -0.86], [0.56, 0.74], [0.515, 0.74], [0.515, -0.86]], 72),
);

export function CylinderBlock() {
  return (
    <>
      {FIN_LEVELS.map((y) => (
        <Solid key={y} geometry={blockFin} finish="castMetal" position={[0, y, 0]} />
      ))}
      {[-0.58, 0.68].map((y) => (
        <Solid key={y} geometry={blockDeck} finish="castMetal" position={[0, y, 0]} />
      ))}
      <Solid geometry={blockCore} finish="castMetal" side={LATHE_SIDE} />
      <Solid geometry={sleeve} finish="steel" side={LATHE_SIDE} />
    </>
  );
}

const headDeck = upright(plate(createDeck(0.86, 0.5), 0.76, 0.9, 0.015));
const headFin = upright(plate(createDeck(0.8, 0.42), -0.022, 0.022, 0.008));
const headCore = upright(turned([[0.42, 0.78], [0.62, 0.78], [0.62, 1.34], [0.42, 1.34]], 48));
const headTop = upright(plate(createDeck(0.74, 0.34), 1.3, 1.4, 0.015));
const chamber = upright(turned([[0.5, 0.78], [0.42, 0.94], [0.2, 1.02], [0, 1.04]], 48));
const cradle = plate(
  new Shape()
    .moveTo(-0.34, 1.38)
    .lineTo(0.34, 1.38)
    .lineTo(0.27, CAM_Y)
    .lineTo(0.12, CAM_Y)
    .absarc(0, CAM_Y, 0.12, 0, Math.PI, true)
    .lineTo(-0.27, CAM_Y)
    .closePath(),
  -0.07,
  0.07,
  0.012,
  20,
);
const ports = [1, -1].map((side) => ({
  pipe: tube([[0.4 * side, 1.02, 0], [0.7 * side, 1.08, 0], [1.02 * side, 1.12, 0]], 0.2, 16),
  flange: plate(roundedShape([[-0.2, -0.36], [0.2, -0.36], [0.2, 0.36], [-0.2, 0.36]], 0.16), -0.04, 0.04, 0.01)
    .rotateY(Math.PI / 2)
    .translate(1.02 * side, 1.12, 0),
  mouth: turned([[0, 0.005], [0.15, 0.005]], 32).rotateY((Math.PI / 2) * side).translate(1.062 * side, 1.12, 0),
}));

export function CylinderHead() {
  return (
    <>
      <Solid geometry={headDeck} finish="castMetal" />
      {[1, 1.1, 1.2].map((y) => (
        <Solid key={y} geometry={headFin} finish="castMetal" position={[0, y, 0]} />
      ))}
      <Solid geometry={headCore} finish="castMetal" side={LATHE_SIDE} />
      <Solid geometry={headTop} finish="castMetal" />
      <Solid geometry={chamber} finish="steel" side={LATHE_SIDE} />
      {[-0.44, 0.44].map((z) => (
        <Solid key={z} geometry={cradle} finish="castMetal" position={[0, 0, z]} />
      ))}
      {ports.map(({ pipe, flange, mouth }, i) => (
        <group key={i}>
          <Solid geometry={pipe} finish="castMetal" />
          <Solid geometry={flange} finish="castMetal" />
          <Solid geometry={mouth} finish="rubber" side={LATHE_SIDE} />
        </group>
      ))}
    </>
  );
}

const valveStem = upright(
  turned([[0, -0.02], [0.24, -0.02], [0.25, 0.01], [0.24, 0.04], [0.09, 0.1], [0.042, 0.2], [0.042, 0.98], [0, 0.98]], 40),
);
const valveSpring = upright(coil(0.13, 0.36, 5.5, 0.022)).translate(0, 0.72, 0);
const valveRetainer = upright(
  turned([[0.042, 0.88], [0.16, 0.88], [0.17, 0.9], [0.17, 0.93], [0.1, 0.96], [0.042, 0.96]], 32),
);

/** Satu katup dengan per dan penahannya. Kepala katup ada di titik nol. */
export function Valve() {
  return (
    <>
      <Solid geometry={valveStem} finish="chrome" />
      <Solid geometry={valveSpring} finish="darkSteel" />
      <Solid geometry={valveRetainer} finish="steel" side={LATHE_SIDE} />
    </>
  );
}

function createLobe() {
  const shape = new Shape()
    .absarc(0, 0, 0.16, Math.PI - 0.5, TAU + 0.5, false)
    .lineTo(0.075, 0.245)
    .absarc(0, 0.22, 0.08, 0.35, Math.PI - 0.35, false)
    .closePath();
  return plate(shape, -0.08, 0.08, 0.01, 24);
}

const camLobe = createLobe();
const camShaft = turned([[0, -0.62], [0.09, -0.62], [0.09, 0.84], [0, 0.84]], 28);
const camJournal = turned([[0.09, -0.07], [0.12, -0.07], [0.12, 0.07], [0.09, 0.07]], 32);
const camSprocket = plate(createSprocket(SPROCKET_RADIUS.cam, 28, 0.09), CHAIN_Z - 0.03, CHAIN_Z + 0.03, 0.006);

export function Camshaft() {
  return (
    <>
      <Solid geometry={camShaft} finish="steel" />
      <Solid geometry={camLobe} finish="chrome" position={[0, 0, 0.15]} rotation={[0, 0, 2.3]} />
      <Solid geometry={camLobe} finish="chrome" position={[0, 0, -0.15]} rotation={[0, 0, -2.3]} />
      {[-0.44, 0.44].map((z) => (
        <Solid key={z} geometry={camJournal} finish="chrome" side={LATHE_SIDE} position={[0, 0, z]} />
      ))}
      <Solid geometry={camSprocket} finish="darkSteel" />
    </>
  );
}

function createRocker() {
  const shape = roundedShape(
    [[-0.3, -0.03], [-0.24, 0.06], [-0.06, 0.12], [0.1, 0.12], [0.3, 0.06], [0.34, -0.02], [0.3, -0.08], [0.1, -0.1], [-0.08, -0.1], [-0.26, -0.1]],
    0.04,
  );
  shape.holes.push(circleHole([0, 0], 0.06, 24));
  return plate(shape, -0.08, 0.08, 0.015);
}

const rocker = createRocker();
const rockerPin = turned([[0, -0.2], [0.06, -0.2], [0.06, 0.2], [0, 0.2]], 24);
const adjusterScrew = upright(turned([[0, -0.13], [0.03, -0.13], ...threadProfile(0.035, -0.12, 0.16), [0, 0.17]], 16));
const adjusterNut = upright(hexagon(0.065, 0.06, 0.12));

/** Pelatuk klep dengan baut penyetel celah di ujung yang menekan katup. */
export function RockerArm() {
  return (
    <>
      <Solid geometry={rocker} finish="steel" />
      <Solid geometry={rockerPin} finish="chrome" />
      <group position={[0.27, 0, 0]}>
        <Solid geometry={adjusterScrew} finish="chrome" />
        <Solid geometry={adjusterNut} finish="darkSteel" flatShading />
      </group>
    </>
  );
}

const chain = loop(
  { x: CRANK_Y, radius: SPROCKET_RADIUS.crank },
  { x: CAM_Y, radius: SPROCKET_RADIUS.cam },
  92 * 4,
  (link) => {
    const isPlate = link % 4 < 3;
    const out = isPlate ? 0.045 : 0.028;
    const z = Math.floor(link / 4) % 2 === 0 ? 0.075 : 0.055;
    return [[out, CHAIN_Z - z], [out, CHAIN_Z + z], [-out, CHAIN_Z + z], [-out, CHAIN_Z - z]];
  },
).rotateZ(Math.PI / 2);

export function TimingChain() {
  return <Solid geometry={chain} finish="darkSteel" flatShading />;
}

const plugShell = turned(
  [[0, 0], [0.06, 0], [0.09, 0.02], ...threadProfile(0.1, 0.03, 0.33), [0.1, 0.34], [0.14, 0.35], [0.14, 0.4], [0.11, 0.41], [0.11, 0.62], [0.13, 0.63], [0.13, 0.68], [0.085, 0.72]],
  32,
);
const plugHex = hexagon(0.17, 0.42, 0.58);
const plugCeramic = turned(
  [[0.085, 0.68], [0.088, 0.78], [0.078, 0.8], [0.088, 0.82], [0.078, 0.85], [0.088, 0.87], [0.078, 0.9], [0.07, 1.06], [0.05, 1.08], [0, 1.08]],
  32,
);
const plugTerminal = turned([[0, 1.05], [0.032, 1.05], [0.032, 1.1], [0.05, 1.12], [0.05, 1.2], [0.03, 1.22], [0, 1.22]], 24);
const plugElectrode = tube([[0.07, 0, 0.02], [0.07, 0, -0.07], [0.05, 0, -0.1], [-0.02, 0, -0.1]], 0.018, 16);
const plugCenter = turned([[0, -0.06], [0.025, -0.06], [0.025, 0.02], [0, 0.02]], 16);

/** Busi. Elektrodanya di titik nol, terminalnya di z positif. */
export function SparkPlug() {
  return (
    <>
      <Solid geometry={plugShell} finish="steel" side={LATHE_SIDE} />
      <Solid geometry={plugHex} finish="steel" flatShading />
      <Solid geometry={plugCeramic} finish="ceramic" />
      <Solid geometry={plugTerminal} finish="chrome" />
      <Solid geometry={plugElectrode} finish="steel" />
      <Solid geometry={plugCenter} finish="chrome" />
    </>
  );
}
