import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

test("semua tabel ditutup dari Data API Supabase", () => {
  const migrations = readdirSync("prisma/migrations", { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map(({ name }) => readFileSync(`prisma/migrations/${name}/migration.sql`, "utf8"))
    .join("\n");
  const tables = [...readFileSync("prisma/schema.prisma", "utf8").matchAll(/^model (\w+)/gm)];
  assert.ok(tables.length > 0);
  for (const [, table] of tables) {
    assert.ok(migrations.includes(`ALTER TABLE "${table}" ENABLE ROW LEVEL SECURITY`), table);
  }
});
