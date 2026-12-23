"use client";

import { type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { type ReactNode, useEffect, useRef } from "react";
import { type Group, MathUtils, Quaternion, Vector3 } from "three";
import { type PartLook, PartLookContext } from "./finish";
import type { Model, Piece, Pose } from "./model";

const SPEED = 5;
/** Kanvas hanya digambar saat perlu, jadi jeda antar gambar bisa sangat panjang. */
const MAX_FRAME_SECONDS = 1 / 30;
/** Geseran jari di atas batas ini (piksel) berarti memutar model, bukan memilih part. */
const MAX_TAP_MOVEMENT = 6;

export type AssemblyProps = {
  removed: ReadonlySet<string>;
  replaced?: ReadonlySet<string>;
  selected?: string | null;
  /** Membuat part lain tembus pandang supaya letak yang dipilih terlihat. */
  isolateSelected?: boolean;
  /** Mulai dari keadaan terurai, lalu merakit diri. */
  startsApart?: boolean;
  onSelect?: (part: string) => void;
  /** Benda tambahan yang menempel pada satu part, misalnya alat ukur. */
  attachment?: { part: string; node: ReactNode } | null;
};

/** Semua part satu model, yang bisa dilepas dan dipasang satu per satu. */
export function Assembly({
  model,
  removed,
  replaced,
  selected,
  isolateSelected = false,
  startsApart = false,
  onSelect,
  attachment,
}: AssemblyProps & { model: Model }) {
  const rootRef = useRef<Group>(null);
  const groupsRef = useRef(new Map<string, Group>());
  /** 0 berarti terpasang, 1 berarti sudah di tempatnya setelah dilepas. */
  const progressRef = useRef(new Map<string, number>());
  const invalidate = useThree((three) => three.invalidate);

  useEffect(() => invalidate(), [invalidate, removed]);

  useFrame((_, delta) => {
    const seconds = Math.min(delta, MAX_FRAME_SECONDS);
    const skipsMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let isMoving = false;

    for (const part of new Set(model.pieces.map((piece) => piece.part))) {
      const target = removed.has(part) ? 1 : 0;
      const current = progressRef.current.get(part) ?? (startsApart ? 1 : target);
      const isDone = skipsMotion || Math.abs(target - current) < 0.001;
      progressRef.current.set(part, isDone ? target : MathUtils.damp(current, target, SPEED, seconds));
      isMoving ||= !isDone;
    }

    const progressOf = (part: string) => progressRef.current.get(part) ?? 0;
    for (const piece of model.pieces) {
      const group = groupsRef.current.get(piece.id);
      const carrier = model.pieces.find(({ part }) => part === piece.inside);
      if (group) placePiece(group, piece, carrier, progressOf);
    }
    if (rootRef.current) placeRoot(rootRef.current, model, Math.max(...progressRef.current.values()));
    if (isMoving) invalidate();
  });

  function handleClick(event: ThreeEvent<MouseEvent>, part: string) {
    if (!onSelect || event.delta > MAX_TAP_MOVEMENT) return;
    event.stopPropagation();
    onSelect(part);
  }

  function lookOf(part: string): PartLook {
    if (part === selected) return "selected";
    if (!selected) return "normal";
    // Part di dalam part lain tidak terlihat selama belum dilepas.
    const coversSelected =
      !removed.has(selected) &&
      model.pieces.some((piece) => piece.part === selected && piece.inside === part);
    return isolateSelected || coversSelected ? "ghost" : "normal";
  }

  return (
    <group ref={rootRef}>
      {model.pieces.map(({ id, part, Shape }) => (
        <group
          key={id}
          name={part}
          ref={(group) => {
            if (group) groupsRef.current.set(id, group);
            return () => groupsRef.current.delete(id);
          }}
          onClick={(event) => handleClick(event, part)}
        >
          <PartLookContext value={lookOf(part)}>
            <Shape isNew={replaced?.has(part) ?? false} />
          </PartLookContext>
          {attachment?.part === part && attachment.node}
        </group>
      ))}
    </group>
  );
}

function placeRoot(root: Group, { whole, apart }: Model, apartness: number) {
  root.scale.setScalar(MathUtils.lerp(whole.scale, apart.scale, apartness));
  root.position.lerpVectors(whole.position, apart.position, apartness);
}

function placePiece(
  group: Group,
  piece: Piece,
  carrier: Piece | undefined,
  progressOf: (part: string) => number,
) {
  const start = carrier
    ? carriedPose(piece.installed, carrier, progressOf(carrier.part))
    : piece.installed;
  const { position, rotation } = between(start, piece.removed, progressOf(piece.part));
  group.position.copy(position);
  group.quaternion.copy(rotation);
}

/** Part digeser keluar dulu, baru diputar, supaya tidak menembus part di sebelahnya. */
function between(from: Pose, to: Pose, progress: number): Pose {
  const turn = MathUtils.smoothstep(progress, 0.35, 1);
  return {
    position: new Vector3().lerpVectors(from.position, to.position, progress),
    rotation: new Quaternion().slerpQuaternions(from.rotation, to.rotation, turn),
  };
}

function carriedPose(installed: Pose, carrier: Piece, carrierProgress: number): Pose {
  const current = between(carrier.installed, carrier.removed, carrierProgress);
  const offset = installed.position.clone().sub(carrier.installed.position);
  return {
    position: offset.applyQuaternion(current.rotation).add(current.position),
    rotation: current.rotation.clone().multiply(installed.rotation),
  };
}
