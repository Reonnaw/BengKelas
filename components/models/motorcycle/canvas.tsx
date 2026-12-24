"use client";

import type { ThreeEvent } from "@react-three/fiber";
import type { ReactNode } from "react";
import { CameraControls } from "@/components/viewer/camera-controls";
import { PartLookContext } from "@/components/viewer/finish";
import { Stage } from "@/components/viewer/stage";
import type { SystemId } from "@/lib/guide/types";
import { type InstalledSystems, SystemInMotor } from "./system-in-motor";

/** Motor diputar supaya seluruh sisi kirinya masuk layar. */
const CENTER = { x: 6.6, y: 2.7 };
const FACING = 0.85;
/** Geseran jari di atas batas ini (piksel) berarti memutar model, bukan memilih sistem. */
const MAX_TAP_MOVEMENT = 6;

export type SystemPickerProps = {
  /** Bodi motor digambar utuh, bukan tembus pandang. */
  isSolid: boolean;
  highlighted: string | null;
  onHighlight: (system: SystemId | null) => void;
  onSelect: (system: SystemId) => void;
};

type MotorcycleCanvasProps = SystemPickerProps & {
  body: ReactNode;
  systems: InstalledSystems;
  /** Motor yang rodanya lebih besar digambar lebih kecil supaya tetap muat di layar. */
  scale: number;
};

/** Motor dengan sistem yang bisa dipilih. */
export function MotorcycleCanvas({ body, systems, scale, isSolid, highlighted, onHighlight, onSelect }: MotorcycleCanvasProps) {
  function handleClick(event: ThreeEvent<MouseEvent>, system: SystemId) {
    if (event.delta > MAX_TAP_MOVEMENT) return;
    event.stopPropagation();
    onSelect(system);
  }

  return (
    <Stage>
      <group rotation={[0, FACING, 0]} scale={scale}>
        <group position={[-CENTER.x, -CENTER.y, 0]}>
          <PartLookContext value={isSolid ? "normal" : "ghost"}>{body}</PartLookContext>
          {(Object.keys(systems) as SystemId[]).map((id) => {
            const system = systems[id];
            return (
              system && (
                <SystemInMotor
                  key={id}
                  system={system}
                  look={id === highlighted ? "selected" : "normal"}
                  onClick={(event) => handleClick(event, id)}
                  onPointerOver={(event) => {
                    event.stopPropagation();
                    onHighlight(id);
                  }}
                  onPointerOut={() => onHighlight(null)}
                />
              )
            );
          })}
        </group>
      </group>
      <CameraControls />
    </Stage>
  );
}
