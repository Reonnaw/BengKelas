import { CHAIN_DRIVE } from "@/components/models/chain-drive/model";
import { SPROCKET_DISTANCE } from "@/components/models/chain-drive/shapes";
import { CLUTCH } from "@/components/models/clutch/model";
import { DISC_BRAKE_BY_MOTOR } from "@/components/models/disc-brake/by-motor";
import { DRUM_BRAKE } from "@/components/models/drum-brake/model";
import { ENGINE } from "@/components/models/engine/model";
import { GEARS_IN_MOTOR } from "@/components/models/gearbox/model";
import { SHAFT_DISTANCE } from "@/components/models/gearbox/shapes";
import { placeEngine, placeShafts } from "@/components/models/motorcycle/place";
import type { InstalledSystems } from "@/components/models/motorcycle/system-in-motor";
import { CHAIN_Z, CRANK, CYLINDER_TILT, MAIN_SHAFT, OUTPUT_SHAFT, REAR_AXLE_Y, WHEELBASE } from "./bodywork";

/** Letak tiap sistem di dalam motor sport. Panel rem tromolnya di kanan, karena sisi kiri dipakai gir. */
export const SPORT_SYSTEMS: InstalledSystems = {
  DISC_BRAKE: { model: DISC_BRAKE_BY_MOTOR.KOPLING, place: { position: [0, 0, 0.62], scale: 0.78 } },
  DRUM_BRAKE: { model: DRUM_BRAKE, place: { position: [WHEELBASE, REAR_AXLE_Y, -0.2], rotation: [0, Math.PI, 0], scale: 0.56 } },
  ENGINE: { model: ENGINE, place: placeEngine({ crank: CRANK, tilt: CYLINDER_TILT, scale: 0.85 }) },
  CLUTCH: { model: CLUTCH, place: { position: [MAIN_SHAFT.x, MAIN_SHAFT.y, -1.2], rotation: [0, Math.PI, 0], scale: 0.62 } },
  GEARBOX: {
    model: GEARS_IN_MOTOR,
    place: placeShafts({ side: "inside", front: MAIN_SHAFT, rear: OUTPUT_SHAFT, z: -0.14, distance: SHAFT_DISTANCE }),
  },
  CHAIN_DRIVE: {
    model: CHAIN_DRIVE,
    place: placeShafts({ side: "left", front: OUTPUT_SHAFT, rear: { x: WHEELBASE, y: REAR_AXLE_Y }, z: CHAIN_Z, distance: SPROCKET_DISTANCE }),
  },
};
