import { Shape } from "three";
import { Solid } from "@/components/viewer/finish";
import { arcBand, around, circleHole, coil, hexagon, LATHE_SIDE, plate, turned } from "@/components/viewer/geometry";

const TAU = Math.PI * 2;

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

/** Tiga kampas yang membuka karena gaya lempar, dipakai CVT dan kopling ganda. */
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
