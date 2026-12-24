import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

test("alamat cron menolak permintaan tanpa kunci sebelum membuka basis data", () => {
  const route = readFileSync("app/api/cron/route.ts", "utf8");
  const check = route.indexOf("if (!secret || authorization !== `Bearer ${secret}`)");
  assert.ok(check > 0 && check < route.indexOf("await db."));
});
