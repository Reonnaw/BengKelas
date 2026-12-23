import type { ComponentType } from "react";
import { ExtrudeGeometry, Path, Shape } from "three";
import type { Component } from "@/generated/prisma/enums";

// BELUM DIVERIFIKASI: bentuk dan proporsi disederhanakan, bukan ukuran asli.
// Sumbu z searah poros roda. Sisi piston (dalam) di z negatif, sisi luar di z positif.

const DISC_RADIUS = 1.6;
const PAD_X = 1.3;
const TAU = Math.PI * 2;

function circle(x: number, y: number, radius: number) {
  return new Path().absarc(x, y, radius, 0, TAU, true);
}

function createDiscGeometry() {
  const shape = new Shape().absarc(0, 0, DISC_RADIUS, 0, TAU, false) as Shape;
  shape.holes.push(circle(0, 0, 0.5));
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * TAU;
    shape.holes.push(circle(Math.cos(angle) * 0.68, Math.sin(angle) * 0.68, 0.07));
  }
  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * TAU;
    const radius = i % 2 === 0 ? 1.1 : 1.35;
    shape.holes.push(circle(Math.cos(angle) * radius, Math.sin(angle) * radius, 0.06));
  }
  return new ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: false, curveSegments: 48 }).translate(0, 0, -0.05);
}

function createPistonBlockGeometry() {
  const shape = new Shape()
    .moveTo(-0.4, -0.55)
    .lineTo(0.4, -0.55)
    .lineTo(0.4, 0.55)
    .lineTo(-0.4, 0.55)
    .closePath() as Shape;
  shape.holes.push(circle(0, 0, 0.28));
  return new ExtrudeGeometry(shape, { depth: 0.45, bevelEnabled: false, curveSegments: 32 });
}

const discGeometry = createDiscGeometry();
const pistonBlockGeometry = createPistonBlockGeometry();

type MetalProps = { color: string };

function Metal({ color }: MetalProps) {
  return <meshStandardMaterial color={color} metalness={0.35} roughness={0.5} />;
}

function Disc({ color }: MetalProps) {
  return (
    <mesh geometry={discGeometry}>
      <Metal color={color} />
    </mesh>
  );
}

function CaliperBody({ color }: MetalProps) {
  return (
    <>
      <mesh geometry={pistonBlockGeometry} position={[PAD_X, 0, -0.75]}>
        <Metal color={color} />
      </mesh>
      <mesh position={[PAD_X, 0, -0.79]}>
        <boxGeometry args={[0.8, 1.1, 0.08]} />
        <Metal color={color} />
      </mesh>
      <mesh position={[PAD_X + 0.05, 0, 0.35]}>
        <boxGeometry args={[0.7, 0.8, 0.2]} />
        <Metal color={color} />
      </mesh>
      <mesh position={[1.87, 0, -0.19]}>
        <boxGeometry args={[0.2, 0.8, 1.28]} />
        <Metal color={color} />
      </mesh>
      {[-0.72, 0.72].map((y) => (
        <mesh key={y} position={[1.68, y, -0.5]}>
          <boxGeometry args={[0.36, 0.36, 0.18]} />
          <Metal color={color} />
        </mesh>
      ))}
    </>
  );
}

function Piston({ color }: MetalProps) {
  return (
    <mesh position={[PAD_X, 0, -0.46]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.24, 0.24, 0.44, 40]} />
      <Metal color={color} />
    </mesh>
  );
}

function PistonSeal({ color }: MetalProps) {
  return (
    <mesh position={[PAD_X, 0, -0.45]}>
      <torusGeometry args={[0.26, 0.035, 12, 40]} />
      <Metal color={color} />
    </mesh>
  );
}

/** `side` -1 untuk kampas dalam (sisi piston), 1 untuk kampas luar. */
function createPad(side: -1 | 1) {
  return function Pad({ color }: MetalProps) {
    return (
      <>
        <mesh position={[PAD_X, 0, side * 0.19]}>
          <boxGeometry args={[0.6, 1, 0.06]} />
          <Metal color={color} />
        </mesh>
        <mesh position={[1.67, 0, side * 0.19]}>
          <boxGeometry args={[0.16, 0.24, 0.06]} />
          <Metal color={color} />
        </mesh>
        <mesh position={[PAD_X, 0, side * 0.11]}>
          <boxGeometry args={[0.54, 0.94, 0.1]} />
          <meshStandardMaterial color={color} metalness={0} roughness={1} />
        </mesh>
      </>
    );
  };
}

function PadPin({ color }: MetalProps) {
  return (
    <group position={[1.69, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh position={[0, -0.12, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 1.4, 20]} />
        <Metal color={color} />
      </mesh>
      <mesh position={[0, 0.58, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 0.1, 20]} />
        <Metal color={color} />
      </mesh>
    </group>
  );
}

function CaliperBolts({ color }: MetalProps) {
  return [-0.72, 0.72].map((y) => (
    <group key={y} position={[1.7, y, -0.45]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh>
        <cylinderGeometry args={[0.07, 0.07, 0.5, 20]} />
        <Metal color={color} />
      </mesh>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.13, 0.13, 0.12, 6]} />
        <Metal color={color} />
      </mesh>
    </group>
  ));
}

export const PART_SHAPES: Record<Component, { Shape: ComponentType<MetalProps>; color: string }> = {
  DISC: { Shape: Disc, color: "#b9bdbb" },
  CALIPER_BODY: { Shape: CaliperBody, color: "#8b918e" },
  PISTON: { Shape: Piston, color: "#d6d9d8" },
  PISTON_SEAL: { Shape: PistonSeal, color: "#3a3f3d" },
  INNER_PAD: { Shape: createPad(-1), color: "#5c6360" },
  OUTER_PAD: { Shape: createPad(1), color: "#5c6360" },
  PAD_PIN: { Shape: PadPin, color: "#dfe2e1" },
  CALIPER_BOLTS: { Shape: CaliperBolts, color: "#4a504d" },
};
