import assert from "node:assert/strict";
import { test } from "node:test";
import { MOTORS } from "./index.ts";
import { createQuiz } from "./quiz.ts";

const systems = [...new Set(Object.values(MOTORS).flatMap((motor) => motor.systems))];

test("kuis menanyakan setiap part sekali, dengan empat pilihan yang berbeda", () => {
  for (const system of systems) {
    const parts = Object.keys(system.parts);
    const quiz = createQuiz(parts);
    assert.deepEqual(quiz.map(({ answer }) => answer).sort(), [...parts].sort(), system.id);
    for (const { answer, options } of quiz) {
      assert.equal(new Set(options).size, 4, system.id);
      assert.ok(options.includes(answer), system.id);
    }
  }
});

test("tugas tiap part berbeda, supaya soalnya hanya punya satu jawaban", () => {
  for (const system of systems) {
    const roles = Object.values(system.parts).map(({ role }) => role);
    assert.equal(new Set(roles).size, roles.length, system.id);
  }
});
