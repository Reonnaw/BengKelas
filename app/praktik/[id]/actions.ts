"use server";

import { recordStep, type StepResult } from "@/lib/attempts";
import { requireStudent } from "@/lib/session";
import { parseStepInput } from "@/lib/step-input";

export async function submitStep(attemptId: unknown, input: unknown): Promise<StepResult> {
  const student = await requireStudent();
  const step = parseStepInput(input);
  if (typeof attemptId !== "string" || !step) {
    return { status: "failed", message: "Langkah tidak dikenal. Muat ulang halaman." };
  }
  return recordStep(student.id, attemptId, step);
}
