import assert from "node:assert/strict";
import { test } from "node:test";
import { CASES } from "../prisma/cases.ts";
import { EXAMPLES, workOn } from "../prisma/examples.ts";
import { findMistakes } from "./mistakes.ts";
import { calculateScore, MAX_SCORE } from "./scoring.ts";

test("pekerjaan contoh tanpa kesalahan mendapat skor penuh", () => {
  for (const serviceCase of CASES) {
    assert.deepEqual(calculateScore(workOn(serviceCase, {}), serviceCase), MAX_SCORE);
  }
});

test("pekerjaan contoh selesai, kecuali yang sengaja berhenti", () => {
  for (const [username, works] of Object.entries(EXAMPLES)) {
    for (const [slug, slips] of Object.entries(works)) {
      const serviceCase = CASES.find((other) => other.slug === slug);
      assert.ok(serviceCase, `${username}: kasus ${slug} tidak ada`);
      const isFinished = workOn(serviceCase, slips).at(-1)?.type === "FINISH";
      assert.equal(isFinished, !slips.stopsBeforeDiagnosis, `${username}: ${slug}`);
    }
  }
});

test("kesalahan contoh terbaca di halaman guru", () => {
  const [padsCase] = CASES;
  const steps = workOn(padsCase, { tooEarly: ["PISTON"], wrongTool: ["DISC"] });
  assert.deepEqual(
    findMistakes(steps, padsCase).map(({ label }) => label),
    ["Lepas piston sebelum waktunya", "Cakram diukur dengan jangka sorong, bukan mikrometer"],
  );
});
