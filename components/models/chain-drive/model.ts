import { type Model, placement, pose } from "@/components/viewer/model";
import type { ChainDrivePart } from "@/lib/guide/chain-drive";
import {
  Chain,
  ChainAdjuster,
  Dampers,
  FrontSprocket,
  RearSprocket,
  SPROCKET_DISTANCE,
  SprocketCarrier,
  SprocketCover,
} from "./shapes";

/** Semua part diputar sama besar, supaya barisnya terlihat seperti ditarik keluar dari porosnya. */
const TURN = 0.95;
const onOutputShaft = pose([-SPROCKET_DISTANCE / 2, 0, 0]);
const onRearAxle = pose([SPROCKET_DISTANCE / 2, 0, 0]);

/** Baris atas dimulai dari part di mesin, lalu part di roda belakang. Rantainya direbahkan di bawah. */
export const CHAIN_DRIVE: Model<ChainDrivePart> = {
  whole: placement(1.18, [-0.25, 0.1, 0]),
  apart: placement(1.08, [-0.22, 0, 0]),
  pieces: [
    { id: "chain", part: "CHAIN", Shape: Chain, installed: pose([0, 0, 0]), removed: pose([-0.45, -1.22, 0], [-1, 0, 0]) },
    { id: "front-sprocket", part: "FRONT_SPROCKET", Shape: FrontSprocket, installed: onOutputShaft, removed: pose([-1.32, 0.75, 0], [0, TURN, 0]) },
    { id: "cover", part: "COVER", Shape: SprocketCover, installed: onOutputShaft, removed: pose([-2.3, 0.75, 0], [0, 0.6, 0]) },
    { id: "rear-sprocket", part: "REAR_SPROCKET", Shape: RearSprocket, installed: onRearAxle, removed: pose([-0.13, 0.75, 0], [0, TURN, 0]) },
    { id: "carrier", part: "CARRIER", Shape: SprocketCarrier, installed: onRearAxle, removed: pose([1.26, 0.75, 0], [0, TURN, 0]) },
    { id: "dampers", part: "DAMPERS", Shape: Dampers, installed: onRearAxle, removed: pose([2.36, 0.75, 0], [0, TURN, 0]) },
    { id: "adjuster", part: "ADJUSTER", Shape: ChainAdjuster, installed: onRearAxle, removed: pose([2.4, -0.32, 0], [0, 0.4, 0]) },
  ],
};
