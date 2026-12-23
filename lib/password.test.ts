import assert from "node:assert/strict";
import { test } from "node:test";
import { hashPassword, verifyPassword } from "./password.ts";

test("kata sandi yang sama diterima, yang berbeda ditolak", () => {
  const hash = hashPassword("rem-cakram");
  assert.equal(verifyPassword("rem-cakram", hash), true);
  assert.equal(verifyPassword("rem-tromol", hash), false);
});

test("hash tidak pernah sama walau kata sandinya sama", () => {
  assert.notEqual(hashPassword("rem-cakram"), hashPassword("rem-cakram"));
});
