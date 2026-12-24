"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { type Group, Material, MathUtils, Mesh, type PerspectiveCamera, Vector3 } from "three";
import { RestingTool } from "@/components/models/disc-brake/measuring-tool";
import { DISC_BRAKE } from "@/components/models/disc-brake/model";
import { SystemInMotor } from "@/components/models/motorcycle/system-in-motor";
import { Scooter } from "@/components/models/scooter/scooter";
import { DISC_BRAKE_PLACE, SCOOTER_SYSTEMS } from "@/components/models/scooter/systems";
import { Assembly } from "@/components/viewer/assembly";
import { useFittedView } from "@/components/viewer/camera-controls";
import { PartLookContext } from "@/components/viewer/finish";
import { type Model, placement } from "@/components/viewer/model";
import { Stage } from "@/components/viewer/stage";
import type { SystemId } from "@/lib/guide/types";
import { type Scene, SCENES } from "./chapters";
import { useEntrance } from "./use-entrance";
import { FloorLines, FloorShadow } from "./workshop-floor";

const SPEED = 4.5;
const MAX_FRAME_SECONDS = 1 / 30;
/** Bayangan motor harus sampai ke ekornya. Saat hanya rem yang terlihat, bayangannya dibuat tajam. */
const MOTOR_SHADOW_REACH = 28;
/** Bagian lebar layar laptop yang tidak dipakai teks. */
const MODEL_WIDTH_SHARE = 0.62;
const MODEL_SHIFT = 0.2;

/** Rem dipasang di titik nol, jadi motornya yang disesuaikan ke letak dan ukuran rem. */
const MOTOR_SCALE = 1 / DISC_BRAKE_PLACE.scale;
const MOTOR_POSITION = [0, 0, -DISC_BRAKE_PLACE.z * MOTOR_SCALE] as const;
const BRAKE_IN_WHEEL: Model = { ...DISC_BRAKE, whole: placement(1, [0, 0, 0]) };

type StoryCanvasProps = { scene: Scene; progressRef: RefObject<number> };

export default function StoryCanvas({ scene, progressRef }: StoryCanvasProps) {
  const [isMotorSolid, setIsMotorSolid] = useState(true);

  return (
    <Stage maxPixelRatio={1.5} shadowReach={isMotorSolid ? MOTOR_SHADOW_REACH : undefined}>
      <Workshop scene={scene} progressRef={progressRef} onSolidChange={setIsMotorSolid} />
    </Stage>
  );
}

const skipsMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const isWideScreen = () => matchMedia("(min-width: 64rem)").matches;

type WorkshopProps = StoryCanvasProps & { onSolidChange: (isSolid: boolean) => void };

function Workshop({ scene, progressRef, onSolidChange }: WorkshopProps) {
  const motorRef = useRef<Group>(null);
  const solidRef = useRef<Group>(null);
  const ghostRef = useRef<Group>(null);
  const linesRef = useRef<Group>(null);
  const systemsRef = useRef<Group>(null);
  const shownRef = useRef<number | null>(null);
  const invalidate = useThree((three) => three.invalidate);
  const removed = useMemo(() => new Set(scene.removed), [scene]);

  useFittedView(isWideScreen() ? MODEL_WIDTH_SHARE : 1);
  useEntrance(motorRef);

  useLayoutEffect(() => {
    for (const group of [solidRef.current, ghostRef.current, linesRef.current]) {
      forEachMaterial(group, (material) => {
        material.transparent = true;
        material.userData.fullOpacity = material.opacity;
      });
    }
  }, []);

  useEffect(() => {
    const redraw = () => invalidate();
    addEventListener("scroll", redraw, { passive: true });
    return () => removeEventListener("scroll", redraw);
  }, [invalidate]);

  useFrame(({ camera, size }, delta) => {
    const target = skipsMotion() ? Math.round(progressRef.current) : progressRef.current;
    const shown = approach(shownRef.current ?? target, target, delta);
    shownRef.current = shown;

    placeCamera(camera as PerspectiveCamera, shown, size);
    const solid = strengthOf(({ motor }) => motor === "solid", shown);
    fade(solidRef.current, solid);
    fade(ghostRef.current, strengthOf(({ motor }) => motor === "ghost", shown));
    fade(linesRef.current, solid);
    if (systemsRef.current) systemsRef.current.visible = scenesAt(shown).some(({ motor }) => motor === "ghost");
    onSolidChange(solid > 0);
    if (shown !== target) invalidate();
  });

  return (
    <>
      <group ref={motorRef}>
        <group visible={scene.system !== "DISC_BRAKE"}>
          <Assembly model={BRAKE_IN_WHEEL} removed={removed} selected={scene.selected} />
        </group>
        <Tools isVisible={scene.showsTools} />
        <group scale={MOTOR_SCALE} position={MOTOR_POSITION}>
          <group ref={solidRef}>
            <Scooter />
            <FloorShadow />
          </group>
          <group ref={ghostRef}>
            <PartLookContext value="ghost">
              <Scooter />
            </PartLookContext>
          </group>
          <group ref={systemsRef}>
            <SystemsInside active={scene.system} />
          </group>
        </group>
      </group>
      <group ref={linesRef} scale={MOTOR_SCALE} position={MOTOR_POSITION}>
        <FloorLines />
      </group>
    </>
  );
}

/** Rem cakramnya sudah ada di layar, jadi baru digambar lagi di sini saat harus menyala. */
function SystemsInside({ active }: { active: SystemId | null }) {
  return Object.entries(SCOOTER_SYSTEMS)
    .filter(([id]) => id !== "DISC_BRAKE" || id === active)
    .map(([id, system]) => (
      <SystemInMotor key={id} system={system} look={id === active ? "selected" : "normal"} />
    ));
}

function approach(shown: number, target: number, delta: number) {
  if (skipsMotion()) return target;
  const next = MathUtils.damp(shown, target, SPEED, Math.min(delta, MAX_FRAME_SECONDS));
  return Math.abs(target - next) < 0.0005 ? target : next;
}

/** Adegan yang baru lewat dan adegan yang sedang dituju. */
const scenesAt = (shown: number) => [SCENES[Math.floor(shown)], SCENES[Math.ceil(shown)]];

function placeCamera(camera: PerspectiveCamera, shown: number, size: { width: number; height: number }) {
  const [from, to] = scenesAt(shown);
  const blend = MathUtils.smoothstep(shown % 1, 0, 1);
  const between = (start: Scene["camera"]["position"], end: Scene["camera"]["position"]) =>
    new Vector3(...start).lerp(new Vector3(...end), blend);

  camera.position.copy(between(from.camera.position, to.camera.position));
  camera.lookAt(between(from.camera.target, to.camera.target));

  const shift = isWideScreen() ? MODEL_SHIFT * size.width : 0;
  camera.setViewOffset(size.width, size.height, -shift, 0, size.width, size.height);
}

/** Seberapa jelas satu benda, dari 0 sampai 1. Pergantiannya terjadi di tengah perjalanan kamera. */
function strengthOf(isShownIn: (scene: Scene) => boolean, shown: number) {
  const [from, to] = scenesAt(shown).map((scene) => (isShownIn(scene) ? 1 : 0));
  return MathUtils.lerp(from, to, MathUtils.smoothstep(shown % 1, 0.4, 0.8));
}

function fade(group: Group | null, strength: number) {
  if (!group) return;
  group.visible = strength > 0;
  forEachMaterial(group, (material) => {
    material.opacity = strength * material.userData.fullOpacity;
  });
}

function forEachMaterial(group: Group | null, change: (material: Material) => void) {
  group?.traverse((child) => {
    if (child instanceof Mesh && child.material instanceof Material) change(child.material);
  });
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
