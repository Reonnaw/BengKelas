import { type Model, placement, pose } from "@/components/viewer/model";
import type { DrumBrakePart } from "@/lib/guide/drum-brake";
import {
  Adjuster,
  ARM_TIP,
  BrakeArm,
  BrakePanel,
  Cam,
  Drum,
  PIVOT_Y,
  ReturnSpring,
  Shoe,
  WearIndicator,
} from "./shapes";

const QUARTER_TURN = Math.PI / 2;

/** Part yang dilepas ditata berjajar. Pojok kanan atas dikosongkan karena di sana ada tombol. */
export const DRUM_BRAKE: Model<DrumBrakePart> = {
  whole: placement(1.25, [0, 0.3, 0]),
  apart: placement(0.86, [-0.1, 0, 0]),
  pieces: [
    {
      id: "drum",
      part: "DRUM",
      Shape: Drum,
      installed: pose([0, 0, 0]),
      removed: pose([-2.05, 0.5, -0.4], [0, 0.45, 0]),
    },
    {
      id: "panel",
      part: "BRAKE_PANEL",
      Shape: BrakePanel,
      installed: pose([0, 0, 0]),
      removed: pose([1.45, 0.3, -0.2], [0, -0.3, 0]),
    },
    {
      id: "shoe-right",
      part: "SHOES",
      Shape: Shoe,
      installed: pose([0, 0, 0]),
      removed: pose([-2.3, -2.85, 0.3], [0.5, 0.25, QUARTER_TURN]),
    },
    {
      id: "shoe-left",
      part: "SHOES",
      Shape: Shoe,
      installed: pose([0, 0, 0], [0, 0, Math.PI]),
      removed: pose([0.4, -2.85, 0.3], [0.5, 0.25, QUARTER_TURN]),
    },
    {
      id: "spring-top",
      part: "RETURN_SPRINGS",
      Shape: ReturnSpring,
      installed: pose([0, 0.6, 0]),
      removed: pose([-2.6, 2.75, 0]),
    },
    {
      id: "spring-bottom",
      part: "RETURN_SPRINGS",
      Shape: ReturnSpring,
      installed: pose([0, -0.6, 0]),
      removed: pose([-2.6, 2.4, 0]),
    },
    {
      id: "cam",
      part: "CAM",
      Shape: Cam,
      installed: pose([0, -PIVOT_Y, 0]),
      removed: pose([-1, 2.6, 0], [0, QUARTER_TURN, 0]),
    },
    {
      id: "indicator",
      part: "WEAR_INDICATOR",
      Shape: WearIndicator,
      installed: pose([0, -PIVOT_Y, 0]),
      removed: pose([0.95, 2.15, 0], [0, 0.3, 0]),
    },
    {
      id: "arm",
      part: "BRAKE_ARM",
      Shape: BrakeArm,
      installed: pose([0, -PIVOT_Y, 0]),
      removed: pose([3.2, 1.25, 0], [0, -0.3, 0]),
    },
    {
      id: "adjuster",
      part: "ADJUSTER",
      Shape: Adjuster,
      installed: pose([ARM_TIP.x, ARM_TIP.y - PIVOT_Y, 0.88], [0, QUARTER_TURN, 0]),
      removed: pose([3.1, -1.9, 0.2], [0, QUARTER_TURN, 0]),
    },
  ],
};
