import { type Model, placement, pose } from "@/components/viewer/model";
import { ClutchShoes } from "@/components/models/clutch/centrifugal";
import type { CvtPart } from "@/lib/guide/cvt";
import {
  Belt,
  ClutchBell,
  CvtSpring,
  FanPulley,
  RampPlate,
  RearPulley,
  RollerHousing,
  Rollers,
  SHAFT_X,
} from "./shapes";

/** Semua part diputar sama besar, supaya barisnya terlihat seperti ditarik keluar dari porosnya. */
const TURN = 1.2;

/** Baris atas berisi part di poros depan, baris bawah berisi part di poros belakang. */
export const CVT: Model<CvtPart> = {
  whole: placement(1.3, [-0.05, 0.1, -0.4]),
  apart: placement(0.82, [0.1, 0.12, 0]),
  pieces: [
    {
      id: "ramp-plate",
      part: "RAMP_PLATE",
      Shape: RampPlate,
      installed: pose([-SHAFT_X, 0, 0]),
      removed: pose([-3.1, 1.9, 0], [0, TURN, 0]),
    },
    {
      id: "rollers",
      part: "ROLLERS",
      Shape: Rollers,
      installed: pose([-SHAFT_X, 0, 0]),
      removed: pose([-1.9, 1.9, 0], [0, TURN, 0]),
    },
    {
      id: "roller-housing",
      part: "ROLLER_HOUSING",
      Shape: RollerHousing,
      installed: pose([-SHAFT_X, 0, 0]),
      removed: pose([-0.5, 1.9, 0], [0, TURN, 0]),
    },
    {
      id: "fan-pulley",
      part: "FAN_PULLEY",
      Shape: FanPulley,
      installed: pose([-SHAFT_X, 0, 0]),
      removed: pose([0.7, 1.9, 0], [0, TURN, 0]),
    },
    {
      id: "belt",
      part: "BELT",
      Shape: Belt,
      installed: pose([0, 0, 0]),
      removed: pose([0.4, 0, 0], [-1.25, 0, 0]),
    },
    {
      id: "rear-pulley",
      part: "REAR_PULLEY",
      Shape: RearPulley,
      installed: pose([SHAFT_X, 0, 0]),
      removed: pose([-2.7, -1.75, 0], [0, TURN, 0]),
    },
    {
      id: "cvt-spring",
      part: "CVT_SPRING",
      Shape: CvtSpring,
      installed: pose([SHAFT_X, 0, 0]),
      removed: pose([-1.5, -1.75, 0], [0, TURN, 0]),
    },
    {
      id: "clutch-shoes",
      part: "CLUTCH_SHOES",
      Shape: ClutchShoes,
      installed: pose([SHAFT_X, 0, 0]),
      removed: pose([-0.1, -1.75, 0], [0, TURN, 0]),
    },
    {
      id: "clutch-bell",
      part: "CLUTCH_BELL",
      Shape: ClutchBell,
      installed: pose([SHAFT_X, 0, 0]),
      removed: pose([1.7, -1.75, 0], [0, TURN, 0]),
    },
  ],
};
