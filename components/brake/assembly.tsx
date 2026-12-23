"use client";

import { type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { type ReactNode, useEffect, useRef } from "react";
import { type Group, MathUtils, Quaternion, Vector3 } from "three";
import type { Component } from "@/generated/prisma/enums";
import { COMPONENTS } from "@/lib/brake";
import { type PartLook, PartLookContext } from "./finish";
import { INSIDE_CALIPER_BODY, PIECES, type Piece, type Pose } from "./pieces";

const SPEED = 5;
/** Kanvas hanya digambar saat perlu, jadi jeda antar gambar bisa sangat panjang. */
const MAX_FRAME_SECONDS = 1 / 30;
/** Geseran jari di atas batas ini (piksel) berarti memutar rem, bukan memilih komponen. */
const MAX_TAP_MOVEMENT = 6;

/** Rem yang utuh diperbesar supaya tidak terlihat kecil saat belum ada part di sekelilingnya. */
const WHOLE_VIEW = { scale: 1.35, position: new Vector3(-0.35, 0.1, 0) };
const APART_VIEW = { scale: 1, position: new Vector3(-0.3, 0.12, 0) };

const caliperBody = PIECES.find(({ component }) => component === "CALIPER_BODY")!;

export type AssemblyProps = {
  removed: ReadonlySet<Component>;
  replaced?: ReadonlySet<Component>;
  selected?: Component | null;
  /** Membuat komponen lain tembus pandang supaya letak yang dipilih terlihat. */
  isolateSelected?: boolean;
  /** Mulai dari keadaan terurai, lalu merakit diri. */
  startsApart?: boolean;
  onSelect?: (component: Component) => void;
  /** Benda tambahan yang menempel pada satu komponen, misalnya alat ukur. */
  attachment?: { component: Component; node: ReactNode } | null;
};

export function Assembly({
  removed,
  replaced,
  selected,
  isolateSelected = false,
  startsApart = false,
  onSelect,
  attachment,
}: AssemblyProps) {
  const rootRef = useRef<Group>(null);
  const groupsRef = useRef(new Map<string, Group>());
  /** 0 berarti terpasang, 1 berarti sudah di tempatnya setelah dilepas. */
  const progressRef = useRef(new Map<Component, number>());
  const invalidate = useThree((three) => three.invalidate);

  useEffect(() => invalidate(), [invalidate, removed]);

  useFrame((_, delta) => {
    const seconds = Math.min(delta, MAX_FRAME_SECONDS);
    const skipsMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let isMoving = false;

    for (const component of COMPONENTS) {
      const target = removed.has(component) ? 1 : 0;
      const current = progressRef.current.get(component) ?? (startsApart ? 1 : target);
      const isDone = skipsMotion || Math.abs(target - current) < 0.001;
      progressRef.current.set(component, isDone ? target : MathUtils.damp(current, target, SPEED, seconds));
      isMoving ||= !isDone;
    }

    const progressOf = (component: Component) => progressRef.current.get(component) ?? 0;
    for (const piece of PIECES) {
      const group = groupsRef.current.get(piece.id);
      if (group) placePiece(group, piece, progressOf);
    }
    if (rootRef.current) placeRoot(rootRef.current, Math.max(...progressRef.current.values()));
    if (isMoving) invalidate();
  });

  function handleClick(event: ThreeEvent<MouseEvent>, component: Component) {
    if (!onSelect || event.delta > MAX_TAP_MOVEMENT) return;
    event.stopPropagation();
    onSelect(component);
  }

  function lookOf(component: Component): PartLook {
    if (component === selected) return "selected";
    if (!selected) return "normal";
    // Piston dan seal tidak terlihat selama masih di dalam bodi kaliper.
    const coversSelected =
      component === "CALIPER_BODY" && INSIDE_CALIPER_BODY.has(selected) && !removed.has(selected);
    return isolateSelected || coversSelected ? "ghost" : "normal";
  }

  return (
    <group ref={rootRef}>
      {PIECES.map(({ id, component, Shape }) => (
        <group
          key={id}
          name={component}
          ref={(group) => {
            if (group) groupsRef.current.set(id, group);
            return () => groupsRef.current.delete(id);
          }}
          onClick={(event) => handleClick(event, component)}
        >
          <PartLookContext value={lookOf(component)}>
            <Shape isNew={replaced?.has(component) ?? false} />
          </PartLookContext>
          {attachment?.component === component && attachment.node}
        </group>
      ))}
    </group>
  );
}

function placeRoot(root: Group, apartness: number) {
  root.scale.setScalar(MathUtils.lerp(WHOLE_VIEW.scale, APART_VIEW.scale, apartness));
  root.position.lerpVectors(WHOLE_VIEW.position, APART_VIEW.position, apartness);
}

function placePiece(group: Group, piece: Piece, progressOf: (component: Component) => number) {
  const start = INSIDE_CALIPER_BODY.has(piece.component)
    ? insideCaliperBody(piece.installed, progressOf("CALIPER_BODY"))
    : piece.installed;
  const { position, rotation } = between(start, piece.removed, progressOf(piece.component));
  group.position.copy(position);
  group.quaternion.copy(rotation);
}

/** Part digeser keluar dulu, baru diputar, supaya tidak menembus cakram. */
function between(from: Pose, to: Pose, progress: number): Pose {
  const turn = MathUtils.smoothstep(progress, 0.35, 1);
  return {
    position: new Vector3().lerpVectors(from.position, to.position, progress),
    rotation: new Quaternion().slerpQuaternions(from.rotation, to.rotation, turn),
  };
}

function insideCaliperBody(installed: Pose, bodyProgress: number): Pose {
  const body = between(caliperBody.installed, caliperBody.removed, bodyProgress);
  const offset = installed.position.clone().sub(caliperBody.installed.position);
  return {
    position: offset.applyQuaternion(body.rotation).add(body.position),
    rotation: body.rotation.clone().multiply(installed.rotation),
  };
}
