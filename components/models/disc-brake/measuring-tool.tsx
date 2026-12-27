"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { type ReactNode, useLayoutEffect, useRef } from "react";
import { type Group, MathUtils, Shape } from "three";
import type { Component, Tool } from "@/generated/prisma/enums";
import { Solid } from "@/components/viewer/finish";
import { LATHE_SIDE, plate, roundedShape, turned } from "@/components/viewer/geometry";
import type { VisiblePads } from "@/lib/brake";
import { PAD_BACK, padSurface, USED_PAD_MM } from "./shapes";

type Triple = [x: number, y: number, z: number];
type Target = { position: Triple; rotation: Triple; halfThickness: number };

const QUARTER_TURN = Math.PI / 2;

/** Titik ukur di tiap komponen. Komponen lain memang tidak diukur. */
function findTarget(component: Component, pads: VisiblePads): Target | null {
  if (component === "DISC") {
    return { position: [-1.03, 1.03, 0], rotation: [0, 0, QUARTER_TURN / 2], halfThickness: 0.05 };
  }
  if (component !== "INNER_PAD" && component !== "OUTER_PAD") return null;

  const surface = padSurface(pads[component] ?? USED_PAD_MM);
  const middle = (PAD_BACK + surface) / 2;
  const halfThickness = (PAD_BACK - surface) / 2;
  return component === "INNER_PAD"
    ? { position: [0.14, 0.3, -middle], rotation: [0, 0, -QUARTER_TURN], halfThickness }
    : { position: [0.14, 0.3, middle], rotation: [0, Math.PI, QUARTER_TURN], halfThickness };
}

const OPEN_GAP = 0.4;
const CLOSING_SPEED = 5;
const MAX_FRAME_SECONDS = 1 / 30;

// Kedua alat digambar dengan celah ukur di titik nol, rahang tetap di sisi z negatif.

function sidePlate(shape: Shape | Shape[], thickness: number) {
  return plate(shape, -thickness / 2, thickness / 2, 0.006).rotateY(-QUARTER_TURN);
}

function rectangle(left: number, right: number, bottom: number, top: number) {
  return new Shape().moveTo(left, bottom).lineTo(right, bottom).lineTo(right, top).lineTo(left, top).closePath();
}

const rulerBeam = sidePlate(rectangle(-0.2, 1.7, 0.44, 0.58), 0.05);
const rulerTicks = sidePlate(
  Array.from({ length: 28 }, (_, i) => {
    const z = 0.1 + i * 0.055;
    return rectangle(z, z + 0.012, 0.44, i % 5 === 0 ? 0.54 : 0.5);
  }),
  0.056,
);
const fixedJaw = sidePlate(
  roundedShape([[0, -0.08], [-0.05, -0.08], [-0.2, 0.26], [-0.24, 0.58], [-0.1, 0.72], [-0.02, 0.72], [0, 0.58]], 0.02),
  0.07,
);
const slidingJaw = sidePlate(
  roundedShape(
    [[0, -0.08], [0.05, -0.08], [0.2, 0.26], [0.24, 0.4], [0.62, 0.4], [0.62, 0.62], [0.12, 0.62], [0.08, 0.72], [0, 0.72]],
    0.02,
  ),
  0.09,
);

function VernierFixed() {
  return (
    <>
      <Solid geometry={rulerBeam} finish="steel" />
      <Solid geometry={rulerTicks} finish="rubber" />
      <Solid geometry={fixedJaw} finish="steel" />
    </>
  );
}

function VernierMoving() {
  return <Solid geometry={slidingJaw} finish="darkSteel" />;
}

const frame = sidePlate(
  new Shape()
    .moveTo(-0.5, -0.07)
    .absarc(0, 0, 0.5, Math.PI, 0, true)
    .lineTo(0.5, -0.07)
    .lineTo(0.35, -0.07)
    .absarc(0, 0, 0.35, 0, Math.PI, false)
    .lineTo(-0.35, -0.07)
    .closePath(),
  0.1,
);
const anvil = turned([[0, -0.36], [0.05, -0.36], [0.05, 0], [0, 0]], 24);
const sleeve = turned([[0, 0.48], [0.075, 0.48], [0.075, 1], [0, 1]], 28);
const spindle = turned([[0, 0], [0.05, 0], [0.05, 0.9], [0, 0.9]], 24);
const thimble = turned(
  [[0.078, 0.72], [0.105, 0.78], [0.105, 1.14], [0.07, 1.16], [0.07, 1.3], [0, 1.3]],
  28,
);

function MicrometerFixed() {
  return (
    <>
      <Solid geometry={frame} finish="darkSteel" />
      <Solid geometry={anvil} finish="chrome" />
      <Solid geometry={sleeve} finish="steel" position={[0, 0, 0.05]} />
    </>
  );
}

function MicrometerMoving() {
  return (
    <>
      <Solid geometry={spindle} finish="chrome" />
      <Solid geometry={thimble} finish="steel" side={LATHE_SIDE} />
    </>
  );
}

const TOOL_SHAPES: Record<Tool, { fixed: ReactNode; moving: ReactNode }> = {
  VERNIER_CALIPER: { fixed: <VernierFixed />, moving: <VernierMoving /> },
  MICROMETER: { fixed: <MicrometerFixed />, moving: <MicrometerMoving /> },
};

/** Alat ukur yang tergeletak, belum menjepit apa pun. */
export function RestingTool({ tool }: { tool: Tool }) {
  const { fixed, moving } = TOOL_SHAPES[tool];
  return (
    <>
      {fixed}
      <group position={[0, 0, 0.15]}>{moving}</group>
    </>
  );
}

type MeasuringToolProps = { component: Component; tool: Tool; pads?: VisiblePads };

/** Alat ukur yang menjepit komponen. Beri `key` baru untuk memutar ulang gerakannya. */
export function MeasuringTool({ component, tool, pads = {} }: MeasuringToolProps) {
  const movingRef = useRef<Group>(null);
  const invalidate = useThree((three) => three.invalidate);
  const target = findTarget(component, pads);
  const closed = target?.halfThickness ?? 0;

  useLayoutEffect(() => {
    movingRef.current?.position.setZ(closed + OPEN_GAP);
    invalidate();
  }, [closed, invalidate]);

  useFrame((_, delta) => {
    const moving = movingRef.current;
    if (!moving || moving.position.z === closed) return;

    const skipsMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const next = MathUtils.damp(moving.position.z, closed, CLOSING_SPEED, Math.min(delta, MAX_FRAME_SECONDS));
    moving.position.z = skipsMotion || next - closed < 0.001 ? closed : next;
    invalidate();
  });

  if (!target) return null;

  const { fixed, moving } = TOOL_SHAPES[tool];
  return (
    <group position={target.position} rotation={target.rotation}>
      <group position={[0, 0, -closed]}>{fixed}</group>
      <group ref={movingRef}>{moving}</group>
    </group>
  );
}
