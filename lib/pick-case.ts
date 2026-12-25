import type { Diagnosis } from "../generated/prisma/enums.ts";

export type CaseChoice = { id: string; correctDiagnosis: Diagnosis };

/**
 * Memilih kasus untuk percobaan baru. `choices` adalah semua kasus di motor yang dibuka, sedangkan
 * `past` adalah kasus yang pernah dibuka siswa di semua motor, dari yang terbaru.
 * Kasus terakhir di motor itu tidak diulang, dan penyebab yang belum pernah didapat siswa didahulukan.
 */
export function pickCase(choices: readonly CaseChoice[], past: readonly CaseChoice[]): CaseChoice | undefined {
  const last = past.find(({ id }) => choices.some((choice) => choice.id === id));
  const others = choices.filter(({ id }) => id !== last?.id);
  const unseen = others.filter(
    ({ correctDiagnosis }) => !past.some((other) => other.correctDiagnosis === correctDiagnosis),
  );
  // Motor yang kasusnya cuma satu tetap harus bisa diulang.
  const candidates = [unseen, others, choices].find(({ length }) => length > 0) ?? [];
  return candidates[Math.floor(Math.random() * candidates.length)];
}
