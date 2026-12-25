import assert from "node:assert/strict";
import { test } from "node:test";
import type { Motor } from "../generated/prisma/enums.ts";
import { CASES } from "../prisma/cases.ts";
import { type CaseChoice, pickCase } from "./pick-case.ts";

function choicesFor(motor: Motor): CaseChoice[] {
  return CASES.filter((serviceCase) => serviceCase.motor === motor).map(({ slug, correctDiagnosis }) => {
    return { id: slug, correctDiagnosis };
  });
}

/** Membuka kasus satu per satu seperti seorang siswa. Pilihannya acak, jadi diulang untuk 200 siswa. */
function playAsManyStudents(motors: readonly Motor[]) {
  return Array.from({ length: 200 }, () => {
    const past: CaseChoice[] = [];
    for (const motor of motors) past.unshift(pickCase(choicesFor(motor), past)!);
    return past;
  });
}

test("kasus yang diulang tidak pernah sama dengan yang terakhir di motor itu", () => {
  const maticIds = new Set(choicesFor("MATIC").map(({ id }) => id));
  for (const past of playAsManyStudents(["MATIC", "MATIC", "MANUAL", "KOPLING", "MATIC", "MANUAL", "MATIC"])) {
    const played = past.map(({ id }) => id).filter((id) => maticIds.has(id));
    assert.equal(played.length, 4);
    assert.ok(played.every((id, i) => id !== played[i + 1]), played.join(", "));
  }
});

test("tiga kasus pertama siswa selalu mencakup ketiga penyebab", () => {
  for (const past of playAsManyStudents(["KOPLING", "MATIC", "MANUAL"])) {
    assert.equal(new Set(past.map(({ correctDiagnosis }) => correctDiagnosis)).size, 3);
  }
});

test("urutan penyebabnya tidak sama untuk semua siswa", () => {
  const firstCases = playAsManyStudents(["MATIC"]).map(([first]) => first.id);
  assert.equal(new Set(firstCases).size, choicesFor("MATIC").length);
});

test("motor yang kasusnya cuma satu tetap bisa diulang", () => {
  const [onlyCase] = choicesFor("MATIC");
  assert.equal(pickCase([onlyCase], [onlyCase]), onlyCase);
  assert.equal(pickCase([], []), undefined);
});
