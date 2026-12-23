import type { ThreeElements } from "@react-three/fiber";
import { CVT } from "@/components/models/cvt/model";
import { DISC_BRAKE } from "@/components/models/disc-brake/model";
import { DRUM_BRAKE } from "@/components/models/drum-brake/model";
import { ENGINE } from "@/components/models/engine/model";
import { type PartLook, PartLookContext } from "@/components/viewer/finish";
import type { Model } from "@/components/viewer/model";
import type { SystemId } from "@/lib/guide/types";
import { CRANK_X, DRIVEN_X, REAR_AXLE_Y, WHEELBASE } from "./bodywork";

type Place = Pick<ThreeElements["group"], "position" | "rotation" | "scale">;

/** Rem cakram menempel di sisi kiri roda depan. */
export const DISC_BRAKE_PLACE = { z: 0.62, scale: 0.594 };

/** Letak tiap sistem di dalam motor. Kepala silindernya menghadap ke depan. */
const SYSTEMS_IN_SCOOTER: Record<SystemId, { model: Model; place: Place }> = {
  DISC_BRAKE: { model: DISC_BRAKE, place: { position: [0, 0, DISC_BRAKE_PLACE.z], scale: DISC_BRAKE_PLACE.scale } },
  DRUM_BRAKE: { model: DRUM_BRAKE, place: { position: [WHEELBASE, REAR_AXLE_Y, 0.05], scale: 0.48 } },
  CVT: { model: CVT, place: { position: [(CRANK_X + DRIVEN_X) / 2, 0.27, 1.02], scale: 0.7 } },
  ENGINE: { model: ENGINE, place: { position: [CRANK_X - 0.85, 0.25, -0.1], rotation: [0, 0, Math.PI / 2], scale: 0.55 } },
};

/** Satu sistem yang terpasang utuh di motor. */
export function SystemInScooter({ system, look, ...group }: { system: SystemId; look: PartLook } & ThreeElements["group"]) {
  const { model, place } = SYSTEMS_IN_SCOOTER[system];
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
