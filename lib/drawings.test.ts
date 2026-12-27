import assert from "node:assert/strict";
import { test } from "node:test";
import drawings from "./drawings.json" with { type: "json" };
import { MOTORS } from "./guide/index.ts";

test("gambar 2D motor memuat semua sistemnya", () => {
  for (const { id, systems } of Object.values(MOTORS)) {
    assert.deepEqual(Object.keys(drawings[id].parts).sort(), systems.map((system) => system.id).sort());
  }
});

test("gambar 2D rem tiap motor memuat part yang sama", () => {
  const parts = Object.keys(drawings.DISC_BRAKE.parts).sort();
  for (const drawing of [drawings.DISC_BRAKE_MANUAL, drawings.DISC_BRAKE_KOPLING]) {
    assert.deepEqual(Object.keys(drawing.parts).sort(), parts);
    assert.notEqual(drawing.parts.DISC, drawings.DISC_BRAKE.parts.DISC);
  }
});

test("gambar 2D sistem memuat semua part-nya", () => {
  for (const { id, parts } of Object.values(MOTORS).flatMap(({ systems }) => systems)) {
    assert.deepEqual(Object.keys(drawings[id].parts).sort(), Object.keys(parts).sort());
  }
});
