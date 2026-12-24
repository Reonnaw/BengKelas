import { CVT } from "@/components/models/cvt/model";
import { DISC_BRAKE } from "@/components/models/disc-brake/model";
import { DRUM_BRAKE } from "@/components/models/drum-brake/model";
import { ENGINE } from "@/components/models/engine/model";
import type { InstalledSystems } from "@/components/models/motorcycle/system-in-motor";
import { CRANK_X, DRIVEN_X, REAR_AXLE_Y, WHEELBASE } from "./bodywork";

/** Rem cakram menempel di sisi kiri roda depan. */
export const DISC_BRAKE_PLACE = { z: 0.62, scale: 0.594 };

/** Letak tiap sistem di dalam motor matic. Kepala silindernya menghadap ke depan. */
export const SCOOTER_SYSTEMS: InstalledSystems = {
  DISC_BRAKE: { model: DISC_BRAKE, place: { position: [0, 0, DISC_BRAKE_PLACE.z], scale: DISC_BRAKE_PLACE.scale } },
  DRUM_BRAKE: { model: DRUM_BRAKE, place: { position: [WHEELBASE, REAR_AXLE_Y, 0.05], scale: 0.48 } },
  CVT: { model: CVT, place: { position: [(CRANK_X + DRIVEN_X) / 2, 0.27, 1.02], scale: 0.7 } },
  ENGINE: { model: ENGINE, place: { position: [CRANK_X - 0.85, 0.25, -0.1], rotation: [0, 0, Math.PI / 2], scale: 0.55 } },
};
