"use server";

import { notFound, redirect } from "next/navigation";
import { openAttempt } from "@/lib/attempts";
import { db } from "@/lib/db";
import { requireStudent } from "@/lib/session";

export async function startCase(form: FormData) {
  const student = await requireStudent();
  const caseId = String(form.get("caseId") ?? "");
  if (!(await db.case.findUnique({ where: { id: caseId }, select: { id: true } }))) notFound();

  const attempt = await openAttempt(student.id, caseId);
  redirect(`/praktik/${attempt.id}`);
}
