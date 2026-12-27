import assert from "node:assert/strict";
import { test } from "node:test";
import type { Component } from "../generated/prisma/enums.ts";
import { CASES } from "../prisma/cases.ts";
import {
  COMPONENTS,
  findInstallBlockers,
  findRemoveBlockers,
  findVisiblePads,
  formatMm,
  readWithTool,
} from "./brake.ts";

const removed = (...components: Component[]) => new Set(components);

test("kampas di model terlihat aus hanya kalau ukurannya di bawah batas", () => {
  for (const { slug, measurements } of CASES) {
    const visible = findVisiblePads(measurements);
    for (const { component, actualMm, limitMm } of measurements) {
      if (component !== "INNER_PAD" && component !== "OUTER_PAD") continue;
      assert.equal((visible[component] ?? 0) <= limitMm, actualMm < limitMm, `${slug}: ${component}`);
      assert.ok(Number.isInteger((visible[component] ?? 0) * 2), `${slug}: angkanya tidak dibulatkan`);
    }
  }
});

test("pin kampas bisa dilepas pertama", () => {
  assert.deepEqual(findRemoveBlockers("PAD_PIN", removed()), []);
});

test("bodi kaliper tertahan baut kaliper", () => {
  assert.deepEqual(findRemoveBlockers("CALIPER_BODY", removed("PAD_PIN")), ["CALIPER_BOLTS"]);
});

test("piston tertahan kampas yang belum dilepas", () => {
  const state = removed("PAD_PIN", "CALIPER_BOLTS", "CALIPER_BODY", "OUTER_PAD");
  assert.deepEqual(findRemoveBlockers("PISTON", state), ["INNER_PAD"]);
});

test("bodi kaliper tidak bisa dipasang selama kampas dan cakram belum terpasang", () => {
  const state = removed("PAD_PIN", "CALIPER_BOLTS", "CALIPER_BODY", "OUTER_PAD", "INNER_PAD", "DISC");
  assert.deepEqual(findInstallBlockers("CALIPER_BODY", state), ["OUTER_PAD", "INNER_PAD", "DISC"]);
});

test("semua komponen bisa dibongkar, lalu dipasang dengan urutan terbalik", () => {
  const state = new Set<Component>();
  for (const component of COMPONENTS) {
    assert.deepEqual(findRemoveBlockers(component, state), []);
    state.add(component);
  }
  for (const component of COMPONENTS.toReversed()) {
    assert.deepEqual(findInstallBlockers(component, state), []);
    state.delete(component);
  }
  assert.equal(state.size, 0);
});

test("hasil baca mengikuti ketelitian alat", () => {
  assert.equal(readWithTool("VERNIER_CALIPER", 3.42), 3.4);
  assert.equal(readWithTool("MICROMETER", 3.42), 3.42);
  assert.equal(formatMm(1, "VERNIER_CALIPER"), "1,0 mm");
});
