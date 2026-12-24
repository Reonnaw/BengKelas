import { type Model, placement, pose } from "@/components/viewer/model";
import type { DoubleClutchPart } from "@/lib/guide/double-clutch";
import {
  ClutchLifter,
  PrimaryDrum,
  PrimaryShoes,
  SHAFT_DISTANCE,
  SmallBasket,
  SmallFrictionPlates,
  SmallHub,
  SmallPressurePlate,
  SmallSprings,
  SmallSteelPlates,
} from "./shapes";

/** Semua part diputar sama besar, supaya barisnya terlihat seperti ditarik keluar dari porosnya. */
const TURN = 1.1;
const onCrankshaft = pose([SHAFT_DISTANCE / 2, 0, 0]);
const onMainShaft = pose([-SHAFT_DISTANCE / 2, 0, 0]);

/** Baris atas dimulai dari kopling pertama di poros engkol. Baris bawah berisi kopling kedua. */
export const DOUBLE_CLUTCH: Model<DoubleClutchPart> = {
  whole: placement(1.75, [0.2, 0.05, -0.2]),
  apart: placement(1.12, [0, 0, 0]),
  pieces: [
    { id: "drum", part: "DRUM", Shape: PrimaryDrum, installed: onCrankshaft, removed: pose([-2.3, 1.15, 0], [0, TURN, 0]) },
    { id: "shoes", part: "SHOES", Shape: PrimaryShoes, installed: onCrankshaft, removed: pose([-1.25, 1.15, 0], [0, TURN, 0]) },
    { id: "lifter", part: "LIFTER", Shape: ClutchLifter, installed: onMainShaft, removed: pose([-0.2, 1.3, 0], [0, 0.6, 0]) },
    { id: "basket", part: "BASKET", Shape: SmallBasket, installed: onMainShaft, removed: pose([-2.3, -0.95, 0], [0, TURN, 0]) },
    { id: "hub", part: "HUB", Shape: SmallHub, installed: onMainShaft, removed: pose([-1.05, -0.95, 0], [0, TURN, 0]) },
    { id: "steel-plates", part: "STEEL_PLATES", Shape: SmallSteelPlates, installed: onMainShaft, removed: pose([0.1, -0.95, 0], [0, TURN, 0]) },
    { id: "friction-plates", part: "FRICTION_PLATES", Shape: SmallFrictionPlates, installed: onMainShaft, removed: pose([1.3, -0.95, 0], [0, TURN, 0]) },
    { id: "pressure-plate", part: "PRESSURE_PLATE", Shape: SmallPressurePlate, installed: onMainShaft, removed: pose([1.9, -0.95, 0], [0, TURN, 0]) },
    { id: "springs", part: "SPRINGS", Shape: SmallSprings, installed: onMainShaft, removed: pose([1, 1.15, 0], [0, TURN, 0]) },
  ],
};
