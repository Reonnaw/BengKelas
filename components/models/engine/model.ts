import { type Model, placement, pose } from "@/components/viewer/model";
import type { EnginePart } from "@/lib/guide/engine";
import {
  CAM_Y,
  Camshaft,
  ConnectingRod,
  CRANK_ANGLE,
  CRANK_Y,
  Crankshaft,
  CylinderBlock,
  CylinderHead,
  Piston,
  ROD_LENGTH,
  RockerArm,
  SparkPlug,
  TimingChain,
  Valve,
} from "./shapes";

const QUARTER_TURN = Math.PI / 2;
const CRANK_THROW = 0.42;
const crankPin = {
  x: Math.sin(CRANK_ANGLE) * CRANK_THROW,
  y: CRANK_Y + Math.cos(CRANK_ANGLE) * CRANK_THROW,
};
const rodTilt = Math.asin(crankPin.x / ROD_LENGTH);
const pistonY = crankPin.y + Math.cos(rodTilt) * ROD_LENGTH;
const VALVE_TILT = 0.38;

export const ENGINE: Model<EnginePart> = {
  whole: placement(1.2, [-0.3, -0.05, 0]),
  apart: placement(0.8, [0, 0, 0]),
  pieces: [
    {
      id: "head",
      part: "CYLINDER_HEAD",
      Shape: CylinderHead,
      installed: pose([0, 0, 0]),
      removed: pose([-1.7, 0.75, 0], [0, 0.3, 0]),
    },
    {
      id: "block",
      part: "CYLINDER_BLOCK",
      Shape: CylinderBlock,
      installed: pose([0, 0, 0]),
      removed: pose([-1.7, -0.35, 0], [0, 0.3, 0]),
    },
    {
      id: "crankshaft",
      part: "CRANKSHAFT",
      Shape: Crankshaft,
      installed: pose([0, CRANK_Y, 0], [0, 0, -CRANK_ANGLE]),
      removed: pose([-1.6, -2.6, 0], [0, 1.2, 0]),
    },
    {
      id: "chain",
      part: "TIMING_CHAIN",
      Shape: TimingChain,
      installed: pose([0, 0, 0]),
      removed: pose([-3.7, 0, 0], [0, 0.4, 0]),
    },
    {
      id: "camshaft",
      part: "CAMSHAFT",
      Shape: Camshaft,
      installed: pose([0, CAM_Y, 0]),
      removed: pose([0.6, 2.7, 0], [0, 1.2, 0]),
    },
    {
      id: "rocker-intake",
      part: "ROCKER_ARMS",
      Shape: RockerArm,
      installed: pose([0.4, 1.82, 0.15]),
      removed: pose([0.4, 1.6, 0]),
    },
    {
      id: "rocker-exhaust",
      part: "ROCKER_ARMS",
      Shape: RockerArm,
      installed: pose([-0.4, 1.82, -0.15], [0, Math.PI, 0]),
      removed: pose([1.3, 1.6, 0]),
    },
    {
      id: "valve-intake",
      part: "VALVES",
      Shape: Valve,
      installed: pose([0.24, 0.86, 0.15], [0, 0, -VALVE_TILT]),
      removed: pose([0.4, 0, 0]),
    },
    {
      id: "valve-exhaust",
      part: "VALVES",
      Shape: Valve,
      installed: pose([-0.24, 0.86, -0.15], [0, 0, VALVE_TILT]),
      removed: pose([1.2, 0, 0]),
    },
    {
      id: "piston",
      part: "PISTON",
      Shape: Piston,
      installed: pose([0, pistonY, 0]),
      removed: pose([2.4, 0.9, 0], [0.2, 0.9, 0]),
    },
    {
      id: "rod",
      part: "CONNECTING_ROD",
      Shape: ConnectingRod,
      installed: pose([crankPin.x, crankPin.y, 0], [0, 0, rodTilt]),
      removed: pose([3.3, -0.9, 0]),
    },
    {
      id: "spark-plug",
      part: "SPARK_PLUG",
      Shape: SparkPlug,
      installed: pose([0, 0.98, -0.3], [-Math.PI + 0.45, 0, 0]),
      removed: pose([1.2, -2, 0], [0, QUARTER_TURN, 0]),
    },
  ],
};
