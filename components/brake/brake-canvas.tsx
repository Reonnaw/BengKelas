"use client";

import { Canvas, type ThreeEvent } from "@react-three/fiber";
import type { Ref } from "react";
import type { Component } from "@/generated/prisma/enums";
import { COMPONENTS } from "@/lib/brake";
import { CameraControls, type CameraHandle } from "./camera-controls";
import { PART_SHAPES } from "./part-shapes";

const SELECTED_COLOR = "#f2b705";
/** Geseran jari di atas batas ini (piksel) berarti memutar rem, bukan memilih komponen. */
const MAX_TAP_MOVEMENT = 6;

export type BrakeCanvasProps = {
  selected: Component;
  onSelect: (component: Component) => void;
  cameraRef: Ref<CameraHandle>;
};

export default function BrakeCanvas({ selected, onSelect, cameraRef }: BrakeCanvasProps) {
  function handleClick(event: ThreeEvent<MouseEvent>, component: Component) {
    if (event.delta > MAX_TAP_MOVEMENT) return;
    event.stopPropagation();
    onSelect(component);
  }

  return (
    <Canvas frameloop="demand" dpr={[1, 2]} camera={{ position: [4, 2.4, 8.5], fov: 35 }}>
      <hemisphereLight args={["#ffffff", "#8b918e", 2]} />
      <directionalLight position={[4, 6, 8]} intensity={2.5} />
      <directionalLight position={[-6, 2, -6]} intensity={1.5} />
      <group position={[-0.5, 0, 0]}>
        {COMPONENTS.map((component) => {
          const { Shape, color } = PART_SHAPES[component];
          return (
            <group key={component} onClick={(event) => handleClick(event, component)}>
              <Shape color={component === selected ? SELECTED_COLOR : color} />
            </group>
          );
        })}
      </group>
      <CameraControls handleRef={cameraRef} />
    </Canvas>
  );
}
