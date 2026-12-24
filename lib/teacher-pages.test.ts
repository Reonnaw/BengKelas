import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

test("halaman kelas dan tinjau hanya untuk guru", () => {
  for (const page of ["app/guru/page.tsx", "app/tinjau/[id]/page.tsx"]) {
    assert.match(readFileSync(page, "utf8"), /^ {2}await requireTeacher\(\);/m, page);
  }
});
