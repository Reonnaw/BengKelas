import type { ThreeElements } from "@react-three/fiber";
import { type PartLook, PartLookContext } from "@/components/viewer/finish";
import type { Model } from "@/components/viewer/model";
import type { SystemId } from "@/lib/guide/types";

/** Satu sistem beserta letaknya di dalam motor. */
type InstalledSystem = {
  model: Model;
  place: Pick<ThreeElements["group"], "position" | "rotation" | "scale">;
};

export type InstalledSystems = Partial<Record<SystemId, InstalledSystem>>;

type SystemInMotorProps = { system: InstalledSystem; look: PartLook } & ThreeElements["group"];

/** Satu sistem yang terpasang utuh di motor. */
export function SystemInMotor({ system: { model, place }, look, ...group }: SystemInMotorProps) {
  return (
    <group {...place} {...group}>
      <PartLookContext value={look}>
        {model.pieces.map(({ id, Shape, installed }) => (
          <group key={id} position={installed.position} quaternion={installed.rotation}>
            <Shape isNew={false} />
          </group>
        ))}
      </PartLookContext>
    </group>
  );
}
