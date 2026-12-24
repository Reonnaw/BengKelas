import { type BufferGeometry, Path, Shape } from "three";
import { type Finish, Solid } from "@/components/viewer/finish";
import {
  arcBand,
  around,
  circleHole,
  coil,
  hexagon,
  LATHE_SIDE,
  plate,
  roundedShape,
  toothedCircle,
  toothedWheel,
  tube,
  turned,
} from "@/components/viewer/geometry";

// BELUM DIVERIFIKASI: bentuk dan proporsi disederhanakan, bukan ukuran asli.
// Sumbu z searah poros transmisi. Sisi mesin ada di z negatif, sisi tutup kopling di z positif.

const TAU = Math.PI * 2;
/** Celah di dinding rumah kopling, tempat telinga kampas. */
const SLOTS = 12;
/** Tiang boss kopling, masing-masing dengan satu per dan satu baut. */
const POSTS = around(4, TAU / 8);
const POST_RADIUS = 0.52;

/** Tumpukan kampas dan plat, urut dari boss kopling ke plat penekan. */
const STACK_START = -0.34;
const FRICTION_THICKNESS = 0.1;
const STEEL_THICKNESS = 0.05;
const PITCH = FRICTION_THICKNESS + STEEL_THICKNESS;
const FRICTION_PLATES = [0, 1, 2, 3, 4].map((i) => STACK_START + i * PITCH);
const STEEL_PLATES = FRICTION_PLATES.slice(1).map((z) => z - STEEL_THICKNESS);

type AtPostsProps = { geometry: BufferGeometry; finish: Finish; flatShading?: boolean };

/** Benda yang sama di setiap tiang boss kopling. */
function AtPosts(props: AtPostsProps) {
  return POSTS.map((angle) => (
    <Solid key={angle} {...props} side={LATHE_SIDE} position={[Math.cos(angle) * POST_RADIUS, Math.sin(angle) * POST_RADIUS, 0]} />
  ));
}

function withPostHoles(shape: Shape, radius: number) {
  for (const angle of POSTS) {
    shape.holes.push(circleHole([Math.cos(angle) * POST_RADIUS, Math.sin(angle) * POST_RADIUS], radius, 24));
  }
  return shape;
}

const boltHead = hexagon(0.115, 0.92, 1.05);
const boltWasher = turned([[0.05, 0.86], [0.2, 0.86], [0.22, 0.88], [0.22, 0.9], [0.2, 0.92], [0.05, 0.92]], 32);
const boltShank = turned([[0, 0.44], [0.055, 0.44], [0.055, 0.88], [0, 0.88]], 20);

export function ClutchBolts() {
  return (
    <>
      <AtPosts geometry={boltHead} finish="darkSteel" flatShading />
      <AtPosts geometry={boltWasher} finish="steel" />
      <AtPosts geometry={boltShank} finish="chrome" />
    </>
  );
}

const spring = coil(0.15, 0.42, 5, 0.032).translate(0, 0, 0.65);

export function ClutchSprings() {
  return <AtPosts geometry={spring} finish="steel" />;
}

const pressureFace = plate(
  withPostHoles(new Shape().absarc(0, 0, 1.06, 0, TAU, false), 0.14),
  0.42,
  0.48,
  0.012,
  64,
);
const pressureRim = turned(
  [[0.86, 0.36], [1.07, 0.36], [1.09, 0.38], [1.09, 0.5], [1.06, 0.54], [0.92, 0.54], [0.88, 0.48], [0.86, 0.36]],
  96,
);
const springCup = turned([[0.19, 0.46], [0.25, 0.46], [0.25, 0.66], [0.23, 0.68], [0.19, 0.68], [0.19, 0.46]], 32);
const pressureHub = turned([[0.13, 0.42], [0.3, 0.42], [0.28, 0.62], [0.25, 0.64], [0.13, 0.64], [0.13, 0.42]], 40);
const pressureRib = plate(roundedShape([[0.26, 0.46], [0.9, 0.46], [0.9, 0.5], [0.26, 0.6]], 0.02), -0.03, 0.03, 0.01)
  .rotateX(Math.PI / 2);

export function PressurePlate() {
  return (
    <>
      <Solid geometry={pressureFace} finish="castMetal" />
      <Solid geometry={pressureRim} finish="castMetal" side={LATHE_SIDE} />
      <Solid geometry={pressureHub} finish="castMetal" side={LATHE_SIDE} />
      <AtPosts geometry={springCup} finish="castMetal" />
      {around(4).map((angle) => (
        <Solid key={angle} geometry={pressureRib} finish="castMetal" rotation={[0, 0, angle]} />
      ))}
    </>
  );
}

const releaseRod = turned(
  [[0, 0.3], [0.2, 0.3], [0.2, 0.37], [0.09, 0.39], [0.09, 1.3], [0.07, 1.33], [0, 1.33]],
  36,
);
/** Gerigi di ujung batang, tempat tuas pembebas menariknya. */
const rackTooth = plate(roundedShape([[0.04, 0], [0.13, 0.015], [0.13, 0.035], [0.04, 0.05]], 0.006), -0.06, 0.06, 0.004)
  .rotateX(Math.PI / 2);
const bearingRace = turned([[0.11, 0.64], [0.23, 0.64], [0.24, 0.65], [0.24, 0.75], [0.23, 0.76], [0.11, 0.76], [0.11, 0.64]], 40);
const bearingGroove = turned([[0.145, 0.763], [0.2, 0.763]], 40);

export function ReleaseRod() {
  return (
    <>
      <Solid geometry={releaseRod} finish="chrome" side={LATHE_SIDE} />
      <Solid geometry={bearingRace} finish="steel" side={LATHE_SIDE} />
      <Solid geometry={bearingGroove} finish="rubber" side={LATHE_SIDE} />
      {[0.95, 1.02, 1.09, 1.16, 1.23].map((z) => (
        <Solid key={z} geometry={rackTooth} finish="steel" position={[0, 0, z]} />
      ))}
    </>
  );
}

function createFrictionBase() {
  const shape = new Shape();
  for (const angle of around(SLOTS, TAU / SLOTS / 2)) {
    const half = TAU / SLOTS / 2;
    shape.absarc(0, 0, 1.12, angle - half, angle - 0.075, false);
    shape.absarc(0, 0, 1.23, angle - 0.07, angle + 0.07, false);
    shape.absarc(0, 0, 1.12, angle + 0.075, angle + half, false);
  }
  shape.closePath();
  shape.holes.push(circleHole([0, 0], 0.9, 72));
  return plate(shape, 0.03, 0.07, 0.006, 4);
}

const frictionBase = createFrictionBase();
/** Bahan geseknya berupa petak-petak. Oli mengalir lewat celahnya. */
const frictionPads = plate(
  around(28).map((angle) => arcBand(0.905, 1.105, angle - 0.092, angle + 0.092)),
  0,
  FRICTION_THICKNESS,
  0.006,
  3,
);

export function FrictionPlates() {
  return FRICTION_PLATES.map((z) => (
    <group key={z} position={[0, 0, z]}>
      <Solid geometry={frictionBase} finish="darkSteel" />
      <Solid geometry={frictionPads} finish="friction" />
    </group>
  ));
}

function createSteelPlate() {
  const shape = new Shape().absarc(0, 0, 1.09, 0, TAU, false);
  shape.holes.push(new Path(toothedCircle(0.885, 40, 0.06).reverse()));
  return plate(shape, 0, STEEL_THICKNESS, 0.006, 64);
}

const steelPlate = createSteelPlate();

export function SteelPlates() {
  return STEEL_PLATES.map((z) => (
    <Solid key={z} geometry={steelPlate} finish="steel" position={[0, 0, z]} />
  ));
}

const hubWall = plate(toothedWheel(0.85, 40, 0.74, 0.06), -0.38, 0.34, 0.012);
const hubFlange = turned([[0.7, -0.44], [1.07, -0.44], [1.08, -0.43], [1.08, -0.36], [1.07, -0.35], [0.7, -0.35], [0.7, -0.44]], 96);
const hubWeb = plate(new Shape(circleHole([0, 0], 0.78, 72).getPoints().reverse()), -0.12, -0.04, 0.01);
const hubPost = turned([[0, -0.1], [0.17, -0.1], [0.13, 0], [0.13, 0.5], [0.115, 0.52], [0.06, 0.52], [0.06, 0.4], [0, 0.4]], 28);
const hubNut = hexagon(0.24, 0.02, 0.18);
const hubWasher = turned([[0.1, -0.04], [0.32, -0.04], [0.32, 0.02], [0.1, 0.02]], 40);
const mainShaftEnd = turned([[0, 0], [0.14, 0], [0.14, 0.24], [0.12, 0.26], [0, 0.26]], 28);

export function ClutchHub() {
  return (
    <>
      <Solid geometry={hubWall} finish="castMetal" />
      <Solid geometry={hubFlange} finish="castMetal" side={LATHE_SIDE} />
      <Solid geometry={hubWeb} finish="castMetal" />
      <AtPosts geometry={hubPost} finish="castMetal" />
      <Solid geometry={hubWasher} finish="steel" side={LATHE_SIDE} />
      <Solid geometry={hubNut} finish="darkSteel" flatShading />
      <Solid geometry={mainShaftEnd} finish="chrome" side={LATHE_SIDE} />
    </>
  );
}

const basketFloor = turned([[0.28, -0.52], [1.2, -0.52], [1.24, -0.5], [1.24, -0.46], [0.28, -0.46], [0.28, -0.52]], 96);
const basketFinger = plate(arcBand(1.14, 1.25, -0.17, 0.17), -0.48, 0.52, 0.015, 8);
const basketBearing = turned([[0.2, -0.76], [0.36, -0.76], [0.36, -0.42], [0.2, -0.42], [0.2, -0.76]], 40);
/** Per di antara gir dan rumah kopling, yang meredam hentakan mesin. */
const damper = tube([[0.72, -0.17, -0.74], [0.74, 0, -0.74], [0.72, 0.17, -0.74]], 0.075, 8);

/** Rumah kopling tanpa gir primernya. */
export function BasketBody() {
  return (
    <>
      <Solid geometry={basketFloor} finish="castMetal" side={LATHE_SIDE} />
      <Solid geometry={basketBearing} finish="steel" side={LATHE_SIDE} />
      {around(SLOTS).map((angle) => (
        <Solid key={angle} geometry={basketFinger} finish="castMetal" rotation={[0, 0, angle]} />
      ))}
      {around(6).map((angle) => (
        <Solid key={angle} geometry={damper} finish="steel" rotation={[0, 0, angle]} />
      ))}
    </>
  );
}

/** Gir yang menerima putaran poros engkol, di punggung rumah kopling. */
export function createPrimaryGear(radius: number, teeth: number) {
  return plate(toothedWheel(radius, teeth, 0.36, 0.08), -0.72, -0.54, 0.012);
}

const primaryGear = createPrimaryGear(1.36, 62);

export function ClutchBasket() {
  return (
    <>
      <BasketBody />
      <Solid geometry={primaryGear} finish="steel" />
    </>
  );
}
