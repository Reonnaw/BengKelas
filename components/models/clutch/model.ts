import { type Model, placement, pose } from "@/components/viewer/model";
import type { ClutchPart } from "@/lib/guide/clutch";
import {
  ClutchBasket,
  ClutchBolts,
  ClutchHub,
  ClutchSprings,
  FrictionPlates,
  PressurePlate,
  ReleaseRod,
  SteelPlates,
} from "./shapes";

/** Semua part diputar sama besar, supaya barisnya terlihat seperti ditarik keluar dari porosnya. */
const TURN = 1.1;
const installed = pose([0, 0, 0]);

/** Baris bawah dimulai dari yang menempel ke mesin, lalu disambung baris atas. */
export const CLUTCH: Model<ClutchPart> = {
  whole: placement(1.6, [0, 0, -0.2]),
  apart: placement(0.8, [0, 0, 0]),
  pieces: [
    { id: "basket", part: "BASKET", Shape: ClutchBasket, installed, removed: pose([-3.1, -1.5, 0], [0, TURN, 0]) },
    { id: "hub", part: "HUB", Shape: ClutchHub, installed, removed: pose([-1.1, -1.5, 0], [0, TURN, 0]) },
    { id: "steel-plates", part: "STEEL_PLATES", Shape: SteelPlates, installed, removed: pose([0.8, -1.5, 0], [0, TURN, 0]) },
    { id: "friction-plates", part: "FRICTION_PLATES", Shape: FrictionPlates, installed, removed: pose([2.75, -1.5, 0], [0, TURN, 0]) },
    { id: "pressure-plate", part: "PRESSURE_PLATE", Shape: PressurePlate, installed, removed: pose([-1.9, 1.5, 0], [0, TURN, 0]) },
    { id: "release-rod", part: "RELEASE_ROD", Shape: ReleaseRod, installed, removed: pose([-3.9, 1.5, 0], [0, TURN, 0]) },
    { id: "springs", part: "SPRINGS", Shape: ClutchSprings, installed, removed: pose([-0.3, 1.5, 0], [0, TURN, 0]) },
    { id: "bolts", part: "BOLTS", Shape: ClutchBolts, installed, removed: pose([1, 1.5, 0], [0, TURN, 0]) },
  ],
};
