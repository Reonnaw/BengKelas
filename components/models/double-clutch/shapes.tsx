import { type ComponentType } from "react";
import { ClutchShoes } from "@/components/models/clutch/centrifugal";
import {
  BasketBody,
  ClutchBolts,
  ClutchHub,
  ClutchSprings,
  createPrimaryGear,
  FrictionPlates,
  PressurePlate,
  SteelPlates,
} from "@/components/models/clutch/shapes";
import { Solid } from "@/components/viewer/finish";
import {
  around,
  hexagon,
  LATHE_SIDE,
  plate,
  roundedShape,
  threadProfile,
  toothedWheel,
  turned,
} from "@/components/viewer/geometry";

// BELUM DIVERIFIKASI: bentuk dan proporsi disederhanakan, bukan ukuran asli.
// Sumbu z searah poros. Sisi mesin ada di z negatif, sisi tutup kopling di z positif.
// Tiap bentuk digambar terhadap porosnya sendiri.

/** Kopling kedua berbentuk sama dengan kopling manual, hanya lebih kecil. */
const SECOND_CLUTCH_SCALE = 0.66;

function small(Shape: ComponentType) {
  return function SmallShape() {
    return (
      <group scale={SECOND_CLUTCH_SCALE}>
        <Shape />
      </group>
    );
  };
}

export const SmallHub = small(ClutchHub);
export const SmallSteelPlates = small(SteelPlates);
export const SmallFrictionPlates = small(FrictionPlates);
export const SmallPressurePlate = small(PressurePlate);
export const SmallSprings = small(() => (
  <>
    <ClutchSprings />
    <ClutchBolts />
  </>
));

const drivenGear = createPrimaryGear(1.62, 74);
export const SmallBasket = small(() => (
  <>
    <BasketBody />
    <Solid geometry={drivenGear} finish="steel" />
  </>
));

const DRIVE_GEAR_RADIUS = 0.42;
/** Jarak kedua poros mengikuti jari-jari dua gir yang bertautan. */
export const SHAFT_DISTANCE = 1.62 * SECOND_CLUTCH_SCALE + DRIVE_GEAR_RADIUS;

const driveGear = plate(toothedWheel(DRIVE_GEAR_RADIUS, 29, 0.14, 0.053), -0.475, -0.356, 0.008);
const drumBody = turned(
  [[0.14, -0.36], [0.6, -0.36], [0.65, -0.32], [0.655, -0.3], [0.655, 0.28], [0.64, 0.3], [0.605, 0.3], [0.605, -0.27], [0.58, -0.3], [0.14, -0.3], [0.14, -0.36]],
  96,
);
const drumBearing = turned([[0.09, -0.42], [0.2, -0.42], [0.2, -0.24], [0.09, -0.24], [0.09, -0.42]], 36);

export function PrimaryDrum() {
  return (
    <>
      <Solid geometry={drumBody} finish="steel" side={LATHE_SIDE} />
      <Solid geometry={drumBearing} finish="chrome" side={LATHE_SIDE} />
      <Solid geometry={driveGear} finish="darkSteel" />
    </>
  );
}

/** Kampas sentrifugal digambar di letaknya pada CVT, jadi digeser masuk ke mangkuk ini. */
export function PrimaryShoes() {
  return (
    <group position={[0, 0, -0.6]} scale={0.64}>
      <ClutchShoes />
    </group>
  );
}

const camPlate = plate(
  roundedShape(
    [[-0.24, 0.16], [0, 0.28], [0.24, 0.16], [0.3, -0.06], [0.82, -0.42], [0.92, -0.34], [1.02, -0.42], [0.86, -0.6], [0.72, -0.56], [0.16, -0.24], [-0.2, -0.2]],
    0.06,
  ),
  0.6,
  0.65,
  0.01,
);
const ballRetainer = plate(roundedShape([[-0.24, -0.15], [0.24, -0.15], [0.26, -0.08], [0.05, 0.28], [-0.05, 0.28], [-0.26, -0.08]], 0.04), 0.545, 0.565, 0.004);
const lifterBearing = turned([[0.08, 0.42], [0.17, 0.42], [0.17, 0.5], [0.08, 0.5], [0.08, 0.42]], 36);
const ball = turned(Array.from({ length: 13 }, (_, i) => {
  const angle = (i / 12 - 0.5) * Math.PI;
  return [Math.cos(angle) * 0.055, Math.sin(angle) * 0.055] as [number, number];
}), 24);
const adjuster = turned([[0, 0.5], ...threadProfile(0.075, 0.5, 0.98), [0.06, 1], [0, 1]], 24);
const lockNut = hexagon(0.14, 0.78, 0.87);

/** Lengan bercabang yang diputar poros pedal gigi, dengan tiga bola di belakangnya. */
export function ClutchLifter() {
  return (
    <>
      <Solid geometry={lifterBearing} finish="chrome" side={LATHE_SIDE} />
      <Solid geometry={ballRetainer} finish="steel" />
      {around(3, Math.PI / 2).map((angle) => (
        <Solid key={angle} geometry={ball} finish="chrome" position={[Math.cos(angle) * 0.18, Math.sin(angle) * 0.18, 0.555]} />
      ))}
      <Solid geometry={camPlate} finish="darkSteel" />
      <Solid geometry={adjuster} finish="steel" side={LATHE_SIDE} />
      <Solid geometry={lockNut} finish="darkSteel" flatShading />
    </>
  );
}
