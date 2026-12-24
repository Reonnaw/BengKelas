import { DISC_BRAKE } from "@/components/models/disc-brake/model";
import { DOUBLE_CLUTCH } from "@/components/models/double-clutch/model";
import { SHAFT_DISTANCE } from "@/components/models/double-clutch/shapes";
import { DRUM_BRAKE } from "@/components/models/drum-brake/model";
import { ENGINE } from "@/components/models/engine/model";
import { placeEngine, placeOnRight } from "@/components/models/motorcycle/place";
import type { InstalledSystems } from "@/components/models/motorcycle/system-in-motor";
import { CRANK, CYLINDER_TILT, MAIN_SHAFT, REAR_AXLE_Y, WHEELBASE } from "./bodywork";

/** Letak tiap sistem di dalam motor bebek. Panel rem tromolnya di kanan, karena sisi kiri dipakai gir. */
export const UNDERBONE_SYSTEMS: InstalledSystems = {
  DISC_BRAKE: { model: DISC_BRAKE, place: { position: [0, 0, 0.54], scale: 0.64 } },
  DRUM_BRAKE: { model: DRUM_BRAKE, place: { position: [WHEELBASE, REAR_AXLE_Y, -0.1], rotation: [0, Math.PI, 0], scale: 0.52 } },
  ENGINE: { model: ENGINE, place: placeEngine({ crank: CRANK, tilt: CYLINDER_TILT, scale: 0.55 }) },
  DOUBLE_CLUTCH: {
    model: DOUBLE_CLUTCH,
    place: placeOnRight({ front: CRANK, rear: MAIN_SHAFT, z: -1.17, distance: SHAFT_DISTANCE }),
  },
};
