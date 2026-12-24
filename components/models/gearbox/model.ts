import { type Model, type Pose, placement, pose } from "@/components/viewer/model";
import type { GearboxPart } from "@/lib/guide/gearbox";
import {
  Bearing,
  COLLAR_OFFSET,
  CounterFork,
  CounterShaft,
  CounterSlidingGear,
  DRUM_SHAFT,
  FirstGear,
  FORK_SHAFT,
  ForkRod,
  FourthGear,
  MainFork,
  MainShaft,
  MainSlidingGear,
  PAIR_AT,
  SecondGear,
  SHAFT_DISTANCE,
  ShiftDrum,
  ShiftShaft,
  ThirdGear,
} from "./shapes";

/** Semua poros melintang di layar, dari ujung kopling di kiri sampai ujung gir depan di kanan. */
const ACROSS = Math.PI / 2;
const TURN = 1.25;
const MAIN_Y = -SHAFT_DISTANCE / 2;
const COUNTER_Y = SHAFT_DISTANCE / 2;

const onMain = (x: number): Pose => pose([x, MAIN_Y, 0], [0, ACROSS, 0]);
const onCounter = (x: number): Pose => pose([x, COUNTER_Y, 0], [0, ACROSS, 0]);

export const GEARBOX: Model<GearboxPart> = {
  whole: placement(1.02, [-0.1, -0.5, 0]),
  apart: placement(0.74, [-0.1, 0, 0]),
  pieces: [
    { id: "main-shaft", part: "MAIN_SHAFT", Shape: MainShaft, installed: onMain(0), removed: pose([-1.6, -2.2, 0], [0, ACROSS, 0]) },
    { id: "third", part: "FREE_GEARS", Shape: ThirdGear, installed: onMain(PAIR_AT.third), removed: pose([1.45, -2.2, 0], [0, TURN, 0]) },
    { id: "main-sliding", part: "SLIDING_GEARS", Shape: MainSlidingGear, installed: onMain(PAIR_AT.second), removed: pose([2.5, -2.2, 0], [0, TURN, 0]) },
    { id: "fourth", part: "FREE_GEARS", Shape: FourthGear, installed: onMain(PAIR_AT.fourth), removed: pose([3.6, -2.2, 0], [0, TURN, 0]) },
    { id: "counter-shaft", part: "COUNTER_SHAFT", Shape: CounterShaft, installed: onCounter(0), removed: pose([-1.6, -0.55, 0], [0, ACROSS, 0]) },
    { id: "first", part: "FREE_GEARS", Shape: FirstGear, installed: onCounter(PAIR_AT.first), removed: pose([1.5, -0.55, 0], [0, TURN, 0]) },
    { id: "counter-sliding", part: "SLIDING_GEARS", Shape: CounterSlidingGear, installed: onCounter(PAIR_AT.third), removed: pose([2.65, -0.55, 0], [0, TURN, 0]) },
    { id: "second", part: "FREE_GEARS", Shape: SecondGear, installed: onCounter(PAIR_AT.second), removed: pose([3.7, -0.55, 0], [0, TURN, 0]) },
    { id: "bearing-main-left", part: "BEARINGS", Shape: Bearing, installed: onMain(-2.02), removed: pose([1.7, 1.15, 0], [0, TURN, 0]) },
    { id: "bearing-main-right", part: "BEARINGS", Shape: Bearing, installed: onMain(2.02), removed: pose([2.3, 1.15, 0], [0, TURN, 0]) },
    { id: "bearing-counter-left", part: "BEARINGS", Shape: Bearing, installed: onCounter(-2.02), removed: pose([2.9, 1.15, 0], [0, TURN, 0]) },
    { id: "bearing-counter-right", part: "BEARINGS", Shape: Bearing, installed: onCounter(2.02), removed: pose([3.5, 1.15, 0], [0, TURN, 0]) },
    {
      id: "main-fork",
      part: "SHIFT_FORKS",
      Shape: MainFork,
      installed: pose([PAIR_AT.second - COLLAR_OFFSET, FORK_SHAFT.y, FORK_SHAFT.z], [0, ACROSS, 0]),
      removed: pose([0.45, 2.05, 0], [0, 0.35, -0.75]),
    },
    {
      id: "counter-fork",
      part: "SHIFT_FORKS",
      Shape: CounterFork,
      installed: pose([PAIR_AT.third + COLLAR_OFFSET, FORK_SHAFT.y, FORK_SHAFT.z], [0, ACROSS, 0]),
      removed: pose([1.75, 2.2, 0], [0, 0.35, -0.1]),
    },
    {
      id: "fork-rod",
      part: "SHIFT_FORKS",
      Shape: ForkRod,
      installed: pose([0, FORK_SHAFT.y, FORK_SHAFT.z], [0, ACROSS, 0]),
      removed: pose([-0.6, 0.65, 0], [0, ACROSS, 0]),
    },
    {
      id: "shift-drum",
      part: "SHIFT_DRUM",
      Shape: ShiftDrum,
      installed: pose([0, DRUM_SHAFT.y, DRUM_SHAFT.z], [0, ACROSS, 0]),
      removed: pose([-3.1, 1.5, 0], [0, 1.1, 0]),
    },
    {
      id: "shift-shaft",
      part: "SHIFT_SHAFT",
      Shape: ShiftShaft,
      installed: pose([0, DRUM_SHAFT.y + 0.1, 0.2], [0, ACROSS, 0]),
      removed: pose([-2.4, 2.85, 0], [0, ACROSS, 0]),
    },
  ],
};

/** Pemindah giginya digambar di atas supaya terlihat. Di dalam motor letaknya lain, jadi di sana cukup poros dan gigi. */
export const GEARS_IN_MOTOR: Model<GearboxPart> = {
  ...GEARBOX,
  pieces: GEARBOX.pieces.filter(({ part }) => !part.startsWith("SHIFT_")),
};
