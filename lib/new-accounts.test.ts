import assert from "node:assert/strict";
import { test } from "node:test";
import { createPassword, createUsernames, parseNames, toUsername } from "./new-accounts.ts";

test("daftar nama dibaca per baris tanpa baris kosong", () => {
  assert.deepEqual(parseNames("  Budi   Santoso \r\n\n Siti\n   "), ["Budi Santoso", "Siti"]);
});

test("username dibuat dari dua kata pertama tanpa tanda baca", () => {
  assert.equal(toUsername("Budi Santoso Wijaya"), "budi.santoso");
  assert.equal(toUsername("M. Rizky"), "m.rizky");
  assert.equal(toUsername("Nur'aini"), "nur.aini");
  assert.equal(toUsername("José"), "jose");
  assert.equal(toUsername("李"), "siswa");
});

test("nama yang sama tidak pernah mendapat username yang sama", () => {
  const taken = new Set(["budi.santoso", "budi.santoso2"]);
  assert.deepEqual(createUsernames(["Budi Santoso", "Budi Santoso", "Siti"], taken), [
    "budi.santoso3",
    "budi.santoso4",
    "siti",
  ]);
});

test("kata sandi acak dan mudah disalin", () => {
  const passwords = Array.from({ length: 50 }, createPassword);
  assert.equal(new Set(passwords).size, 50);
  for (const password of passwords) assert.match(password, /^[a-hjkmnp-z2-9]{8}$/);
});
