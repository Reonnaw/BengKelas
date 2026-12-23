import { Shape } from "three";
import { Solid } from "@/components/viewer/finish";
import {
  arcBand,
  circleHole,
  coil,
  hexagon,
  LATHE_SIDE,
  loop,
  plate,
  roundedShape,
  turned,
} from "@/components/viewer/geometry";

// BELUM DIVERIFIKASI: bentuk dan proporsi disederhanakan, bukan ukuran asli.
// Sumbu z searah poros. Sisi mesin ada di z negatif, sisi tutup CVT di z positif.
// Tiap bentuk digambar terhadap poros pulinya sendiri, dengan V-belt di z nol.

const TAU = Math.PI * 2;
/** Jarak poros puli depan dan belakang dari titik tengah. */
export const SHAFT_X = 1.35;
/** Jari-jari V-belt saat motor diam: kecil di depan, besar di belakang. */
const BELT_RADIUS = { front: 0.52, rear: 0.9 };

function around(count: number, offset = 0) {
  return Array.from({ length: count }, (_, i) => offset + (i / count) * TAU);
}

/** Setiap tiga ruas ada satu gerigi di sisi dalam V-belt. */
const belt = loop(
  { x: -SHAFT_X, radius: BELT_RADIUS.front },
  { x: SHAFT_X, radius: BELT_RADIUS.rear },
  264,
  (link) => {
    const inner = link % 4 < 2 ? -0.13 : -0.07;
    return [[0.08, -0.17], [0.1, -0.16], [0.1, 0.16], [0.08, 0.17], [inner, 0.115], [inner, -0.115]];
  },
);

export function Belt() {
  return <Solid geometry={belt} finish="rubber" flatShading />;
}

function createRampPlate() {
  const shape = new Shape();
  for (const angle of around(3)) {
    shape.absarc(0, 0, 0.72, angle - 0.62, angle + 0.62, false);
    shape.lineTo(Math.cos(angle + 0.7) * 0.56, Math.sin(angle + 0.7) * 0.56);
    shape.lineTo(Math.cos(angle + TAU / 3 - 0.7) * 0.56, Math.sin(angle + TAU / 3 - 0.7) * 0.56);
  }
  shape.closePath();
  shape.holes.push(circleHole([0, 0], 0.17, 32));
  return plate(shape, -0.6, -0.54, 0.012, 20);
}

const rampPlate = createRampPlate();
const rampHub = turned([[0.17, -0.64], [0.26, -0.64], [0.26, -0.5], [0.17, -0.5], [0.17, -0.64]], 40);
const slider = plate(roundedShape([[-0.1, 0.52], [0.1, 0.52], [0.1, 0.82], [-0.1, 0.82]], 0.03), -0.66, -0.46, 0.02);

export function RampPlate() {
  return (
    <>
      <Solid geometry={rampPlate} finish="steel" />
      <Solid geometry={rampHub} finish="steel" side={LATHE_SIDE} />
      {around(3, Math.PI / 6).map((angle) => (
        <Solid key={angle} geometry={slider} finish="rubber" rotation={[0, 0, angle]} />
      ))}
    </>
  );
}

const rollerSleeve = turned([[0.07, -0.13], [0.115, -0.13], [0.13, -0.115], [0.13, 0.115], [0.115, 0.13], [0.07, 0.13]], 28)
  .rotateX(Math.PI / 2);
const rollerCore = turned([[0, -0.12], [0.075, -0.12], [0.075, 0.12], [0, 0.12]], 20).rotateX(Math.PI / 2);

/** Enam roller, masing-masing menggelinding keluar menjauhi poros. */
export function Rollers() {
  return around(6).map((angle) => (
    <group key={angle} rotation={[0, 0, angle]}>
      <group position={[0.46, 0, -0.38]}>
        <Solid geometry={rollerSleeve} finish="rubber" side={LATHE_SIDE} />
        <Solid geometry={rollerCore} finish="chrome" />
      </group>
    </group>
  ));
}

const housingFace = turned(
  [[0.2, -0.24], [0.88, -0.36], [0.93, -0.36], [0.95, -0.34], [0.95, -0.275], [0.93, -0.255], [0.2, -0.08], [0.2, -0.24]],
  96,
);
const housingWall = turned(
  [[0.84, -0.3], [0.84, -0.52], [0.82, -0.54], [0.78, -0.54], [0.76, -0.52], [0.76, -0.3]].reverse() as [number, number][],
  96,
);
const housingBoss = turned([[0.16, -0.56], [0.24, -0.56], [0.24, -0.1], [0.16, -0.1], [0.16, -0.56]], 40);
const pocketWall = plate(roundedShape([[0.26, -0.03], [0.8, -0.03], [0.8, 0.03], [0.26, 0.03]], 0.015), -0.5, -0.28, 0.01);

export function RollerHousing() {
  return (
    <>
      <Solid geometry={housingFace} finish="castMetal" side={LATHE_SIDE} />
      <Solid geometry={housingWall} finish="castMetal" side={LATHE_SIDE} />
      <Solid geometry={housingBoss} finish="chrome" side={LATHE_SIDE} />
      {around(6, Math.PI / 6).map((angle) => (
        <Solid key={angle} geometry={pocketWall} finish="castMetal" rotation={[0, 0, angle]} />
      ))}
    </>
  );
}

const fanFace = turned(
  [[0.14, 0.07], [0.2, 0.08], [0.93, 0.255], [0.99, 0.27], [1, 0.285], [0.98, 0.31], [0.4, 0.31], [0.34, 0.36], [0.34, 0.44], [0.14, 0.44], [0.14, 0.07]],
  96,
);
const fanBlade = plate(
  roundedShape([[0.42, 0.28], [0.98, 0.28], [0.98, 0.46], [0.7, 0.56], [0.42, 0.42]], 0.03),
  -0.018,
  0.018,
  0.008,
).rotateX(Math.PI / 2);
const pulleyNut = hexagon(0.2, 0.44, 0.6);
const shaftEnd = turned([[0, 0.4], [0.12, 0.4], [0.12, 0.66], [0.1, 0.68], [0, 0.68]], 28);

export function FanPulley() {
  return (
    <>
      <Solid geometry={fanFace} finish="castMetal" side={LATHE_SIDE} />
      {around(16).map((angle) => (
        <Solid key={angle} geometry={fanBlade} finish="castMetal" rotation={[0, 0, angle]} />
      ))}
      <Solid geometry={pulleyNut} finish="darkSteel" flatShading />
      <Solid geometry={shaftEnd} finish="steel" />
    </>
  );
}

const drivenFixed = turned(
  [[0.2, -0.3], [0.3, -0.3], [0.34, -0.12], [0.98, -0.25], [1.03, -0.25], [1.05, -0.23], [1.05, -0.195], [1.03, -0.18], [0.3, -0.01], [0.2, -0.01], [0.2, -0.3]],
  96,
);
const drivenMoving = turned(
  [[0.24, 0.01], [0.3, 0.01], [1.03, 0.18], [1.05, 0.195], [1.05, 0.23], [1.03, 0.25], [0.98, 0.25], [0.36, 0.13], [0.33, 0.17], [0.33, 0.56], [0.24, 0.56], [0.24, 0.01]],
  96,
);
const drivenShaft = turned([[0.13, -0.34], [0.2, -0.34], [0.2, 0.8], [0.13, 0.8], [0.13, -0.34]], 32);

export function RearPulley() {
  return (
    <>
      <Solid geometry={drivenFixed} finish="steel" side={LATHE_SIDE} />
      <Solid geometry={drivenMoving} finish="steel" side={LATHE_SIDE} />
      <Solid geometry={drivenShaft} finish="chrome" side={LATHE_SIDE} />
    </>
  );
}

const cvtSpring = coil(0.46, 0.56, 4.5, 0.045).translate(0, 0, 0.45);

export function CvtSpring() {
  return <Solid geometry={cvtSpring} finish="darkSteel" />;
}

function createClutchPlate() {
  const shape = new Shape();
  for (const angle of around(3)) {
    shape.absarc(0, 0, 0.78, angle - 0.42, angle + 0.42, false);
    shape.lineTo(Math.cos(angle + 0.8) * 0.5, Math.sin(angle + 0.8) * 0.5);
    shape.lineTo(Math.cos(angle + TAU / 3 - 0.8) * 0.5, Math.sin(angle + TAU / 3 - 0.8) * 0.5);
  }
  shape.closePath();
  shape.holes.push(circleHole([0, 0], 0.21, 32));
  return plate(shape, 0.72, 0.79, 0.012, 20);
}

const clutchPlate = createClutchPlate();
const clutchShoe = plate(arcBand(0.64, 0.88, -0.82, 0.82), 0.8, 1.02, 0.02, 32);
const clutchLining = plate(arcBand(0.88, 0.935, -0.72, 0.72), 0.8, 1.02, 0.01, 32);
const clutchPin = turned([[0, 0.7], [0.07, 0.7], [0.07, 1.05], [0.055, 1.07], [0, 1.07]], 20);
const clutchSpring = coil(0.05, 0.42, 9, 0.014).rotateX(Math.PI / 2);
const clutchNut = hexagon(0.27, 0.79, 0.93);
const clutchNutRing = turned([[0.13, 0.78], [0.2, 0.78], [0.2, 0.97], [0.13, 0.97], [0.13, 0.78]], 32);

export function ClutchShoes() {
  return (
    <>
      <Solid geometry={clutchPlate} finish="steel" />
      {around(3).map((angle) => (
        <group key={angle} rotation={[0, 0, angle]}>
          <Solid geometry={clutchShoe} finish="castMetal" />
          <Solid geometry={clutchLining} finish="friction" />
          <Solid geometry={clutchPin} finish="chrome" position={[0.72 * Math.cos(0.6), 0.72 * Math.sin(0.6), 0]} />
          <group rotation={[0, 0, TAU / 6]}>
            <Solid geometry={clutchSpring} finish="chrome" position={[0.68, 0, 0.92]} />
          </group>
        </group>
      ))}
      <Solid geometry={clutchNut} finish="darkSteel" flatShading />
      <Solid geometry={clutchNutRing} finish="chrome" side={LATHE_SIDE} />
    </>
  );
}

function createBellFace() {
  const shape = new Shape().absarc(0, 0, 0.93, 0, TAU, false);
  shape.holes.push(circleHole([0, 0], 0.1, 28));
  for (const angle of around(6)) {
    shape.holes.push(circleHole([Math.cos(angle) * 0.62, Math.sin(angle) * 0.62], 0.1, 24));
  }
  return plate(shape, 1.08, 1.14, 0.012, 64);
}

const bellFace = createBellFace();
const bellWall = turned(
  [[0.95, 0.74], [1.02, 0.74], [1.03, 0.76], [1.03, 1.02], [1, 1.1], [0.92, 1.14], [0.92, 1.08], [0.95, 1.04], [0.95, 0.74]],
  96,
);
const bellHub = turned([[0.1, 1.02], [0.2, 1.02], [0.2, 1.24], [0.18, 1.26], [0.1, 1.26], [0.1, 1.02]], 32);

export function ClutchBell() {
  return (
    <>
      <Solid geometry={bellFace} finish="steel" />
      <Solid geometry={bellWall} finish="steel" side={LATHE_SIDE} />
      <Solid geometry={bellHub} finish="chrome" side={LATHE_SIDE} />
    </>
  );
}
