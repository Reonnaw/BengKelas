import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

function assertOrder(file: string, first: string, second: string) {
  const code = readFileSync(file, "utf8");
  const position = code.indexOf(first);
  assert.ok(position > 0 && position < code.indexOf(second), `${file}: ${first} harus sebelum ${second}`);
}

test("batas login berlaku sebelum kata sandi diperiksa", () => {
  assertOrder("lib/auth.ts", "await recordLoginAttempt(", "verifyPassword(password");
});

test("percobaan login dicatat sebelum dihitung", () => {
  assertOrder("lib/login-limit.ts", "db.loginAttempt.create(", "db.loginAttempt.count(");
});
