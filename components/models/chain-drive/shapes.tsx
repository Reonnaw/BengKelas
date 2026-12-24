import { Shape } from "three";
import { Merged } from "@/components/models/motorcycle/merged";
import { type Item, mergeByFinish } from "@/components/models/motorcycle/shapes";
import { Solid } from "@/components/viewer/finish";
import {
  arcBand,
  around,
  circleHole,
  hexagon,
  LATHE_SIDE,
  pathAround,
  plate,
  roundedShape,
  threadProfile,
  toothedWheel,
  turned,
} from "@/components/viewer/geometry";

// BELUM DIVERIFIKASI: ukuran umum rantai motor bebek, dalam desimeter.
// Sumbu z searah poros. Rantai ada di z nol, roda belakang di z negatif, sisi luar motor di z positif.
// Tiap bentuk digambar terhadap porosnya sendiri.

const TAU = Math.PI * 2;
/** Jarak poros gir depan dan poros roda belakang. */
export const SPROCKET_DISTANCE = 3.99;
const PITCH = 0.127;
const TEETH = { front: 14, rear: 36 };
const LINKS = 88;

/** Jari-jari yang dilewati pin rantai saat melingkari gir. */
const pitchRadius = (teeth: number) => PITCH / (2 * Math.sin(Math.PI / teeth));
const FRONT_RADIUS = pitchRadius(TEETH.front);
const REAR_RADIUS = pitchRadius(TEETH.rear);

const path = pathAround(
  { x: -SPROCKET_DISTANCE / 2, radius: FRONT_RADIUS },
  { x: SPROCKET_DISTANCE / 2, radius: REAR_RADIUS },
);
const PINS = Array.from({ length: LINKS }, (_, i) => {
  const { angle, x, radius } = path.pointAt((i / LINKS) * path.total);
  return { angle, x: x + Math.cos(angle) * radius, y: Math.sin(angle) * radius };
});

/** Pelat satu mata rantai, berpinggang di tengah. */
const linkShape = roundedShape(
  [[-0.05, -0.05], [0, -0.054], [PITCH / 2, -0.036], [PITCH, -0.054], [PITCH + 0.05, -0.05], [PITCH + 0.05, 0.05], [PITCH, 0.054], [PITCH / 2, 0.036], [0, 0.054], [-0.05, 0.05]],
  0.04,
);
const clipShape = roundedShape(
  [[-0.045, -0.036], [PITCH + 0.05, -0.036], [PITCH + 0.05, -0.014], [0.03, -0.014], [0.03, 0.014], [PITCH + 0.05, 0.014], [PITCH + 0.05, 0.036], [-0.045, 0.036]],
  0.012,
);
/** Mata penyambung ada di bentangan atas supaya mudah dilihat. */
const MASTER_LINK = 40;

function createChain() {
  const items = PINS.flatMap((pin, i): Item[] => {
    const next = PINS[(i + 1) % LINKS];
    const along = Math.atan2(next.y - pin.y, next.x - pin.x);
    const isOuter = i % 2 === 0;
    const side = isOuter ? 0.062 : 0.045;
    const link = (shape: Shape, z: number, half: number) =>
      plate(shape, z - half, z + half, 0.003, 2).rotateZ(along).translate(pin.x, pin.y, 0);
    return [
      [isOuter ? "steel" : "darkSteel", link(linkShape, side, 0.008)],
      [isOuter ? "steel" : "darkSteel", link(linkShape, -side, 0.008)],
      ["chrome", turned([[0, -0.082], [0.021, -0.082], [0.021, 0.082], [0, 0.082]], 10).translate(pin.x, pin.y, 0)],
      ["chrome", turned([[0.042, -0.034], [0.042, 0.034]], 14).translate(pin.x, pin.y, 0)],
      ...(i === MASTER_LINK ? [["chrome", link(clipShape, 0.078, 0.005)] as const] : []),
    ];
  });
  return mergeByFinish(items);
}

const chain = createChain();

export function Chain() {
  return <Merged parts={chain} />;
}

/** Sela gigi gir diputar supaya tepat berada di pin rantai yang paling ujung. */
function phaseOf(side: 1 | -1) {
  return PINS.reduce((outermost, pin) => (pin.x * side > outermost.x * side ? pin : outermost)).angle;
}

const frontSprocket = plate(toothedWheel(FRONT_RADIUS, TEETH.front, 0.1, 0.09), -0.035, 0.035, 0.008).rotateZ(phaseOf(-1));
const frontHub = turned([[0.09, -0.06], [0.16, -0.06], [0.16, 0.05], [0.09, 0.05], [0.09, -0.06]], 32);
/** Plat pengunci yang menahan gir di alur poros. */
const lockShape = roundedShape([[-0.2, -0.06], [0.2, -0.06], [0.2, 0.06], [-0.2, 0.06]], 0.05);
lockShape.holes.push(circleHole([0, 0], 0.07, 20));
const lockPlate = plate(lockShape, 0.05, 0.075, 0.004);
const lockBolt = hexagon(0.045, 0.075, 0.115);
const outputShaft = turned([[0, -0.12], [0.085, -0.12], [0.085, 0.13], [0.07, 0.145], [0, 0.145]], 24);

export function FrontSprocket() {
  return (
    <>
      <Solid geometry={frontSprocket} finish="steel" />
      <Solid geometry={frontHub} finish="steel" side={LATHE_SIDE} />
      <Solid geometry={outputShaft} finish="chrome" side={LATHE_SIDE} />
      <group rotation={[0, 0, 0.5]}>
        <Solid geometry={lockPlate} finish="darkSteel" />
        {[-0.15, 0.15].map((x) => (
          <Solid key={x} geometry={lockBolt} finish="chrome" flatShading position={[x, 0, 0]} />
        ))}
      </group>
    </>
  );
}

const STUDS = around(4, TAU / 8);
const STUD_RADIUS = 0.43;

function createRearSprocket() {
  const shape = toothedWheel(REAR_RADIUS, TEETH.rear, 0.3, 0.09);
  const turn = phaseOf(1);
  // Lubangnya dihitung mundur dari putaran gir, supaya tetap sejajar dengan baut dudukannya.
  for (const angle of STUDS) {
    shape.holes.push(circleHole([Math.cos(angle - turn) * STUD_RADIUS, Math.sin(angle - turn) * STUD_RADIUS], 0.05, 18));
  }
  for (const angle of around(4)) shape.holes.push(arcBand(0.4, 0.56, angle - turn - 0.42, angle - turn + 0.42));
  return plate(shape, -0.035, 0.035, 0.008, 12).rotateZ(turn);
}

const rearSprocket = createRearSprocket();

export function RearSprocket() {
  return <Solid geometry={rearSprocket} finish="steel" />;
}

const carrierBody = turned(
  [[0.14, -0.3], [0.24, -0.3], [0.24, -0.16], [0.52, -0.16], [0.54, -0.14], [0.54, -0.07], [0.52, -0.05], [0.29, -0.05], [0.29, 0.06], [0.27, 0.08], [0.2, 0.08], [0.2, 0.03], [0.14, 0.03], [0.14, -0.3]],
  72,
);
const carrierSeal = turned([[0.13, 0.03], [0.2, 0.03], [0.2, 0.06], [0.13, 0.06], [0.13, 0.03]], 40);
const vane = plate(roundedShape([[0.22, -0.045], [0.5, -0.045], [0.5, 0.045], [0.22, 0.045]], 0.03), -0.36, -0.14, 0.015);
const studNut = hexagon(0.075, 0.05, 0.12);
const stud = turned([[0, -0.1], [0.04, -0.1], ...threadProfile(0.042, 0, 0.16, 0.02), [0, 0.16]], 16);

/** Sirip di punggungnya mendorong karet tromol. */
export function SprocketCarrier() {
  return (
    <>
      <Solid geometry={carrierBody} finish="castMetal" side={LATHE_SIDE} />
      <Solid geometry={carrierSeal} finish="rubber" side={LATHE_SIDE} />
      {around(4).map((angle) => (
        <Solid key={angle} geometry={vane} finish="castMetal" rotation={[0, 0, angle]} />
      ))}
      {STUDS.map((angle) => (
        <group key={angle} position={[Math.cos(angle) * STUD_RADIUS, Math.sin(angle) * STUD_RADIUS, 0]}>
          <Solid geometry={stud} finish="chrome" side={LATHE_SIDE} />
          <Solid geometry={studNut} finish="darkSteel" flatShading />
        </group>
      ))}
    </>
  );
}

const damper = plate(arcBand(0.2, 0.5, 0.14, TAU / 4 - 0.14), -0.38, -0.18, 0.03, 12);
/** Belahan di tengah karet, supaya bisa tertekan dari dua arah. */
const damperNotch = plate(roundedShape([[0.3, -0.02], [0.51, -0.02], [0.51, 0.02], [0.3, 0.02]], 0.01), -0.385, -0.175, 0.004);

export function Dampers() {
  return around(4).map((angle) => (
    <group key={angle} rotation={[0, 0, angle]}>
      <Solid geometry={damper} finish="rubber" />
      <Solid geometry={damperNotch} finish="friction" rotation={[0, 0, TAU / 8]} />
    </group>
  ));
}

function createCoverShape() {
  const shape = new Shape()
    .absarc(-0.08, 0, 0.5, TAU / 4, (TAU * 3) / 4, false)
    .bezierCurveTo(0.3, -0.5, 0.42, -0.36, 0.5, -0.3)
    .lineTo(0.5, 0.36)
    .bezierCurveTo(0.42, 0.42, 0.2, 0.5, -0.08, 0.5)
    .closePath();
  return shape;
}

const coverFace = plate(createCoverShape(), 0.24, 0.3, 0.02, 24);
const coverRib = plate(roundedShape([[-0.4, -0.018], [0.34, -0.018], [0.34, 0.018], [-0.4, 0.018]], 0.015), 0.29, 0.325, 0.008);
const coverPost = turned([[0.045, 0], [0.085, 0], [0.085, 0.25], [0.045, 0.25], [0.045, 0]], 24);
const coverBolt = hexagon(0.06, 0.3, 0.36);

export function SprocketCover() {
  return (
    <>
      <Solid geometry={coverFace} finish="plastic" />
      {[-0.16, -0.04, 0.08].map((y) => (
        <Solid key={y} geometry={coverRib} finish="plastic" position={[0, y, 0]} />
      ))}
      {[[-0.38, 0.3], [-0.38, -0.3], [0.36, 0.26]].map(([x, y]) => (
        <group key={`${x},${y}`} position={[x, y, 0]}>
          <Solid geometry={coverPost} finish="plastic" side={LATHE_SIDE} />
          <Solid geometry={coverBolt} finish="chrome" flatShading />
        </group>
      ))}
    </>
  );
}

const adjusterEye = turned([[0.1, 0.3], [0.17, 0.3], [0.17, 0.38], [0.1, 0.38], [0.1, 0.3]], 36);
const adjusterRod = turned([[0, 0.15], [0.045, 0.15], ...threadProfile(0.047, 0.36, 0.78, 0.03), [0, 0.78]], 16).rotateY(TAU / 4).translate(0, 0, 0.34);
const adjusterNut = hexagon(0.085, 0, 0.08).rotateY(TAU / 4);
const stopper = plate(roundedShape([[-0.13, -0.15], [0.13, -0.15], [0.13, 0.15], [-0.13, 0.15]], 0.04), 0, 0.04, 0.008).rotateY(TAU / 4);
/** Garis tanda di lengan ayun, tempat menyamakan setelan kiri dan kanan. */
const markPlate = plate(roundedShape([[-0.26, 0.2], [0.3, 0.2], [0.3, 0.32], [-0.26, 0.32]], 0.02), 0.31, 0.33, 0.004);
const mark = plate(roundedShape([[-0.008, 0.215], [0.008, 0.215], [0.008, 0.305], [-0.008, 0.305]], 0.004), 0.328, 0.336, 0.002);
const axle = turned([[0, -0.4], [0.095, -0.4], [0.095, 0.56], [0.08, 0.58], [0, 0.58]], 28);
const axleNut = hexagon(0.17, 0.38, 0.52);

export function ChainAdjuster() {
  return (
    <>
      <Solid geometry={axle} finish="chrome" side={LATHE_SIDE} />
      <Solid geometry={axleNut} finish="darkSteel" flatShading />
      <Solid geometry={adjusterEye} finish="steel" side={LATHE_SIDE} />
      <Solid geometry={adjusterRod} finish="steel" side={LATHE_SIDE} />
      <Solid geometry={stopper} finish="steel" position={[0.46, 0, 0.34]} />
      {[0.51, 0.61].map((x) => (
        <Solid key={x} geometry={adjusterNut} finish="darkSteel" flatShading position={[x, 0, 0.34]} />
      ))}
      <Solid geometry={markPlate} finish="steel" />
      {[-0.16, -0.08, 0, 0.08, 0.16].map((x) => (
        <Solid key={x} geometry={mark} finish="rubber" position={[x, 0, 0]} />
      ))}
    </>
  );
}
