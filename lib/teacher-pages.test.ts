import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const GUARD = /^ {2}const teacher = await requireTeacher\(\);/m;

test("halaman kelas, siswa, dan tinjau hanya untuk guru", () => {
  for (const page of ["app/guru/page.tsx", "app/guru/siswa/page.tsx", "app/tinjau/[id]/page.tsx"]) {
    assert.match(readFileSync(page, "utf8"), GUARD, page);
  }
});

test("setiap aksi di halaman siswa memeriksa gurunya", () => {
  const source = readFileSync("app/guru/siswa/actions.ts", "utf8");
  assert.equal(source.match(new RegExp(GUARD, "gm"))?.length, source.match(/^export async function/gm)?.length);
});
