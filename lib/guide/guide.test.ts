import assert from "node:assert/strict";
import { test } from "node:test";
import { DISC_BRAKE_GUIDE } from "./disc-brake.ts";
import { describeRemoval, findPart, findSystem, partPath, SYSTEMS, systemPath } from "./index.ts";

const lastSegment = (path: string) => path.split("/").at(-1) ?? "";

test("setiap sistem dan part ditemukan lewat alamatnya sendiri", () => {
  for (const system of SYSTEMS) {
    assert.equal(findSystem(lastSegment(systemPath(system))), system);
    for (const part of Object.keys(system.parts)) {
      assert.equal(findPart(system, lastSegment(partPath(system, part))), part);
    }
  }
});

test("alamat yang tidak dikenal tidak menunjuk apa pun", () => {
  assert.equal(findSystem("knalpot"), null);
  assert.equal(findPart(SYSTEMS[0], "busi"), null);
});

test("part ditulis sesuai urutan bongkar", () => {
  for (const system of SYSTEMS) {
    const order = Object.keys(system.parts);
    for (const part of order) {
      for (const blocker of system.removedAfter[part]) {
        assert.ok(order.indexOf(blocker) < order.indexOf(part), `${blocker} sebelum ${part}`);
      }
    }
  }
});

test("petunjuk bongkar menyebut semua part yang menahan", () => {
  assert.equal(describeRemoval(DISC_BRAKE_GUIDE, "PAD_PIN"), "Part ini bisa dilepas paling awal.");
  assert.equal(
    describeRemoval(DISC_BRAKE_GUIDE, "CALIPER_BODY"),
    "Lepas baut kaliper dulu, baru part ini bisa dilepas.",
  );
});
