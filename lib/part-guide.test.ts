import assert from "node:assert/strict";
import { test } from "node:test";
import { COMPONENTS } from "./brake.ts";
import { findPartBySlug, PART_GUIDE } from "./part-guide.ts";

test("setiap part bisa ditemukan lewat alamatnya sendiri", () => {
  for (const component of COMPONENTS) {
    assert.equal(findPartBySlug(PART_GUIDE[component].slug), component);
  }
});

test("alamat yang tidak dikenal tidak menunjuk part mana pun", () => {
  assert.equal(findPartBySlug("busi"), null);
  assert.equal(findPartBySlug(null), null);
});
