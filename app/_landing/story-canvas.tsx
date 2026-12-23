"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { type Group, MathUtils, Vector3 } from "three";
import { RestingTool } from "@/components/models/disc-brake/measuring-tool";
import { DISC_BRAKE } from "@/components/models/disc-brake/model";
import { Assembly } from "@/components/viewer/assembly";
import { useFittedView } from "@/components/viewer/camera-controls";
import { Stage } from "@/components/viewer/stage";
import type { Chapter, Frame } from "./chapters";

const SPEED = 3.5;
const MAX_FRAME_SECONDS = 1 / 30;

type StoryCanvasProps = { frame: Frame; camera: Chapter["camera"]; showsTools: boolean };

export default function StoryCanvas({ frame, camera, showsTools }: StoryCanvasProps) {
  const removed = useMemo(() => new Set(frame.removed), [frame]);

  return (
    <Stage>
      <Assembly model={DISC_BRAKE} removed={removed} selected={frame.selected} startsApart />
      <MovingCamera {...camera} />
      <Tools isVisible={showsTools} />
    </Stage>
  );
}

const skipsMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function MovingCamera({ position, target }: Chapter["camera"]) {
  const lookAtRef = useRef(new Vector3());
  const { camera, invalidate } = useThree();
  useFittedView();

  useEffect(() => invalidate(), [invalidate, position, target]);

  useFrame((_, delta) => {
    const nextPosition = new Vector3(...position);
    const nextTarget = new Vector3(...target);
    const isDone = camera.position.distanceTo(nextPosition) + lookAtRef.current.distanceTo(nextTarget) < 0.002;
    const step = isDone || skipsMotion() ? 1 : 1 - Math.exp(-SPEED * Math.min(delta, MAX_FRAME_SECONDS));

    camera.position.lerp(nextPosition, step);
    lookAtRef.current.lerp(nextTarget, step);
    camera.lookAt(lookAtRef.current);
    if (step < 1) invalidate();
  });

  return null;
}

function Tools({ isVisible }: { isVisible: boolean }) {
  const groupRef = useRef<Group>(null);
  const invalidate = useThree((three) => three.invalidate);

  useEffect(() => invalidate(), [invalidate, isVisible]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    const target = isVisible ? 1 : 0;
    if (!group || group.scale.x === target) return;

    const next = MathUtils.damp(group.scale.x, target, SPEED * 2, Math.min(delta, MAX_FRAME_SECONDS));
    group.scale.setScalar(skipsMotion() || Math.abs(target - next) < 0.005 ? target : next);
    group.visible = group.scale.x > 0;
    invalidate();
  });

  return (
    <group ref={groupRef} position={[-1.9, -2.1, 0.3]} scale={0} visible={false}>
      <group position={[0, 0.1, 0]} rotation={[0, Math.PI / 2, 0]}>
        <RestingTool tool="VERNIER_CALIPER" />
      </group>
      <group position={[0.2, -0.55, 0]} rotation={[0, Math.PI / 2, 0]}>
        <RestingTool tool="MICROMETER" />
      </group>
    </group>
  );
}
