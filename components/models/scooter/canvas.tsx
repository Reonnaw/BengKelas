"use client";

import type { ThreeEvent } from "@react-three/fiber";
import { CameraControls } from "@/components/viewer/camera-controls";
import { PartLookContext } from "@/components/viewer/finish";
import { Stage } from "@/components/viewer/stage";
import { SYSTEMS } from "@/lib/guide";
import type { SystemId } from "@/lib/guide/types";
import { Scooter } from "./scooter";
import { SystemInScooter } from "./systems";

/** Motor diperkecil dan diputar supaya seluruh sisi kirinya masuk layar. */
const SCALE = 0.36;
const CENTER = { x: 6.6, y: 2.7 };
const FACING = 0.85;
/** Geseran jari di atas batas ini (piksel) berarti memutar model, bukan memilih sistem. */
const MAX_TAP_MOVEMENT = 6;

type ScooterCanvasProps = {
  highlighted: SystemId | null;
  onHighlight: (system: SystemId | null) => void;
  onSelect: (system: SystemId) => void;
};

/** Motor tembus pandang dengan empat sistem yang bisa dipilih. */
export default function ScooterCanvas({ highlighted, onHighlight, onSelect }: ScooterCanvasProps) {
  function handleClick(event: ThreeEvent<MouseEvent>, system: SystemId) {
    if (event.delta > MAX_TAP_MOVEMENT) return;
    event.stopPropagation();
    onSelect(system);
  }

  return (
    <Stage>
      <group rotation={[0, FACING, 0]} scale={SCALE}>
        <group position={[-CENTER.x, -CENTER.y, 0]}>
          <PartLookContext value="ghost">
            <Scooter />
          </PartLookContext>
          {SYSTEMS.map(({ id }) => (
            <SystemInScooter
              key={id}
              system={id}
              look={id === highlighted ? "selected" : "normal"}
              onClick={(event) => handleClick(event, id)}
              onPointerOver={(event) => {
                event.stopPropagation();
                onHighlight(id);
              }}
              onPointerOut={() => onHighlight(null)}
            />
          ))}
        </group>
      </group>
      <CameraControls />
    </Stage>
  );
}
