import { CHAIN_DRIVE } from "@/components/models/chain-drive/model";
import { SPROCKET_DISTANCE } from "@/components/models/chain-drive/shapes";
import { DISC_BRAKE_BY_MOTOR } from "@/components/models/disc-brake/by-motor";
import { DOUBLE_CLUTCH } from "@/components/models/double-clutch/model";
import { SHAFT_DISTANCE as CLUTCH_DISTANCE } from "@/components/models/double-clutch/shapes";
import { DRUM_BRAKE } from "@/components/models/drum-brake/model";
import { ENGINE } from "@/components/models/engine/model";
import { GEARS_IN_MOTOR } from "@/components/models/gearbox/model";
import { SHAFT_DISTANCE as GEARBOX_DISTANCE } from "@/components/models/gearbox/shapes";
import { placeEngine, placeShafts } from "@/components/models/motorcycle/place";
import type { InstalledSystems } from "@/components/models/motorcycle/system-in-motor";
import { CHAIN_Z, CRANK, CYLINDER_TILT, MAIN_SHAFT, OUTPUT_SHAFT, REAR_AXLE_Y, WHEELBASE } from "./bodywork";

/** Letak tiap sistem di dalam motor bebek. Panel rem tromolnya di kanan, karena sisi kiri dipakai gir. */
export const UNDERBONE_SYSTEMS: InstalledSystems = {
  DISC_BRAKE: { model: DISC_BRAKE_BY_MOTOR.MANUAL, place: { position: [0, 0, 0.54], scale: 0.64 } },
  DRUM_BRAKE: { model: DRUM_BRAKE, place: { position: [WHEELBASE, REAR_AXLE_Y, -0.1], rotation: [0, Math.PI, 0], scale: 0.52 } },
  ENGINE: { model: ENGINE, place: placeEngine({ crank: CRANK, tilt: CYLINDER_TILT, scale: 0.55 }) },
  DOUBLE_CLUTCH: {
    model: DOUBLE_CLUTCH,
    place: placeShafts({ side: "right", front: CRANK, rear: MAIN_SHAFT, z: -1.17, distance: CLUTCH_DISTANCE }),
  },
  GEARBOX: {
    model: GEARS_IN_MOTOR,
    place: placeShafts({ side: "inside", front: MAIN_SHAFT, rear: OUTPUT_SHAFT, z: -0.2, distance: GEARBOX_DISTANCE }),
  },
  CHAIN_DRIVE: {
    model: CHAIN_DRIVE,
    place: placeShafts({ side: "left", front: OUTPUT_SHAFT, rear: { x: WHEELBASE, y: REAR_AXLE_Y }, z: CHAIN_Z, distance: SPROCKET_DISTANCE }),
  },
};
