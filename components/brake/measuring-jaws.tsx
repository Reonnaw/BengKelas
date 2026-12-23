import type { Component } from "@/generated/prisma/enums";
import { MovingPart } from "./moving-part";

type Target = { center: [x: number, y: number, z: number]; halfThickness: number };

/** Titik ukur pada komponen saat terpasang. Komponen lain memang tidak diukur. */
const TARGETS: Partial<Record<Component, Target>> = {
  INNER_PAD: { center: [1.3, 0.4, -0.14], halfThickness: 0.08 },
  OUTER_PAD: { center: [1.3, 0.4, 0.14], halfThickness: 0.08 },
  DISC: { center: [0, 1.5, 0], halfThickness: 0.05 },
};

const JAW_THICKNESS = 0.06;
const OPEN_GAP = 0.6;
const METAL_COLOR = "#1c1f1e";

type MeasuringJawsProps = { component: Component; position: [number, number, number] };

export function MeasuringJaws({ component, position }: MeasuringJawsProps) {
  const target = TARGETS[component];
  if (!target) return null;

  const closed = target.halfThickness + JAW_THICKNESS / 2;
  return (
    <group position={position}>
      <group position={target.center}>
        {[-1, 1].map((side) => (
          <MovingPart key={side} from={[0, 0, side * OPEN_GAP]} position={[0, 0, side * closed]}>
            <mesh position={[0, 0.2, 0]}>
              <boxGeometry args={[0.14, 0.6, JAW_THICKNESS]} />
              <meshStandardMaterial color={METAL_COLOR} />
            </mesh>
          </MovingPart>
        ))}
        <mesh position={[0, 0.55, 0.3]}>
          <boxGeometry args={[0.14, 0.12, 1.8]} />
          <meshStandardMaterial color={METAL_COLOR} />
        </mesh>
      </group>
    </group>
  );
}
