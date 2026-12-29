"use client";

import { useMemo } from "react";
import { Vector3 } from "three";
import { type Model, placement, type Pose, pose } from "@/components/viewer/model";
import { ModelCanvas } from "@/components/viewer/model-canvas";
import type { Component, Motor } from "@/generated/prisma/enums";
import type { VisiblePads } from "@/lib/brake";
import { DISC_BRAKE_BY_MOTOR, withPads } from "./by-motor";
import { CrackedSeal, createDisc, DISC_STYLES, RustyPiston } from "./shapes";

/** Part yang kecil diperbesar supaya rusaknya terlihat. */
const SCALES: Partial<Record<Component, number>> = { DISC: 1.35, INNER_PAD: 2.6, OUTER_PAD: 2.6, PISTON: 3.6, PISTON_SEAL: 4.5 };

/** Kampas dimiringkan supaya sisi tebalnya terlihat. Bahan gesek kedua kampas menghadap arah yang berlawanan. */
const PAD_POSES: Partial<Record<Component, Pose>> = {
  INNER_PAD: pose([-0.5, 0, 0], [0, -0.75, 0]),
  OUTER_PAD: pose([0.5, 0, 0], [0, Math.PI - 0.75, 0]),
};

const NO_PARTS: ReadonlySet<Component> = new Set();

type WearCanvasProps = { motor: Motor; parts: readonly Component[]; pads: VisiblePads; isReplaced: boolean };

/** Hanya part yang rusak, sebelum atau sesudah diganti. Dipakai setelah kasus selesai, karena menunjukkan jawabannya. */
export default function WearCanvas({ motor, parts, pads, isReplaced }: WearCanvasProps) {
  const model = useMemo(() => createWearModel(motor, parts, pads), [motor, parts, pads]);
  const replaced = useMemo(() => (isReplaced ? new Set(parts) : NO_PARTS), [isReplaced, parts]);
  return <ModelCanvas model={model} removed={NO_PARTS} replaced={replaced} />;
}

/** Selain kampas, part ditata seperti saat dilepas, lalu digeser ke tengah. */
function createWearModel(motor: Motor, parts: readonly Component[], pads: VisiblePads): Model<Component> {
  const wornShapes: Partial<Record<Component, Model["pieces"][number]["Shape"]>> = {
    DISC: createDisc(DISC_STYLES[motor], true),
    PISTON: RustyPiston,
    PISTON_SEAL: CrackedSeal,
  };
  const shown = withPads(DISC_BRAKE_BY_MOTOR[motor], pads).pieces.filter(({ part }) => parts.includes(part));
  const center = new Vector3();
  for (const { removed } of shown) center.addScaledVector(removed.position, 1 / shown.length);

  const pieces = shown.map(({ Shape: GoodShape, removed, ...piece }) => {
    // Kampas sudah membedakan yang bekas dan yang baru.
    const WornShape = wornShapes[piece.part] ?? GoodShape;
    const place = PAD_POSES[piece.part] ?? { ...removed, position: removed.position.clone().sub(center) };
    return {
      ...piece,
      inside: undefined,
      installed: place,
      removed: place,
      Shape: ({ isNew }: { isNew: boolean }) => (isNew ? <GoodShape isNew /> : <WornShape isNew={false} />),
    };
  });
  const whole = placement(Math.min(...parts.map((part) => SCALES[part] ?? 1)), [0, 0, 0]);
  return { pieces, whole, apart: whole };
}
