"use server";

import { notFound, redirect } from "next/navigation";
import { Motor } from "@/generated/prisma/enums";
import { openAttempt } from "@/lib/attempts";
import { requireStudent } from "@/lib/session";
import { isOneOf } from "@/lib/step-input";

export async function startCase(form: FormData) {
  const student = await requireStudent();
  const motor = form.get("motor");
  const attempt = isOneOf(Motor, motor) ? await openAttempt(student.id, motor) : null;
  if (!attempt) notFound();

  redirect(`/praktik/${attempt.id}`);
}
