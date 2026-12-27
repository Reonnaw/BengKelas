import assert from "node:assert/strict";
import { test } from "node:test";
import { describeRemoval, findBlockingParts, findMotor, findPart, findSystem, MOTORS, motorPath, partPath, systemPath } from "./index.ts";

const motors = Object.values(MOTORS);
const systems = [...new Set(motors.flatMap((motor) => motor.systems))];
const lastSegment = (path: string) => path.split("/").at(-1) ?? "";

test("setiap motor, sistem, dan part ditemukan lewat alamatnya sendiri", () => {
  for (const motor of motors) {
    assert.equal(findMotor(lastSegment(motorPath(motor))), motor);
    for (const system of motor.systems) {
      assert.equal(findSystem(motor, lastSegment(systemPath(motor, system))), system);
      for (const part of Object.keys(system.parts)) {
        assert.equal(findPart(system, lastSegment(partPath(motor, system, part))), part);
      }
    }
  }
});

test("alamat yang tidak dikenal tidak menunjuk apa pun", () => {
  assert.equal(findMotor("motor-listrik"), null);
  assert.equal(findSystem(MOTORS.MATIC, "knalpot"), null);
  assert.equal(findPart(MOTORS.MATIC.systems[0], "busi"), null);
});

test("part ditulis sesuai urutan bongkar", () => {
  for (const system of systems) {
    const order = Object.keys(system.parts);
    for (const part of order) {
      for (const blocker of system.removedAfter[part]) {
        assert.ok(order.indexOf(blocker) < order.indexOf(part), `${blocker} sebelum ${part}`);
      }
    }
  }
});

test("latihan bongkar bisa diselesaikan sesuai urutan part", () => {
  for (const system of systems) {
    const removed = new Set<string>();
    for (const part of Object.keys(system.parts)) {
      assert.deepEqual(findBlockingParts(system, part, removed), [], `${system.id}: ${part}`);
      removed.add(part);
    }
  }
});

test("petunjuk bongkar menyebut semua part yang menahan", () => {
  const cvt = systems.find(({ id }) => id === "CVT");
  assert.ok(cvt);
  assert.equal(describeRemoval(cvt, "FAN_PULLEY"), "Part ini bisa dilepas paling awal.");
  assert.equal(
    describeRemoval(cvt, "ROLLER_HOUSING"),
    "Lepas V-belt dulu, baru part ini bisa dilepas.",
  );
  assert.equal(
    describeRemoval(cvt, "BELT"),
    "Lepas kipas puli depan dan mangkuk kopling dulu, baru part ini bisa dilepas.",
  );
});
