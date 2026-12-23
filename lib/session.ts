import "server-only";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { Role } from "@/generated/prisma/enums";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export const getCurrentUser = cache(async () => {
  // Auth.js memakai waktu dan angka acak, jadi harus dijalankan per permintaan, bukan saat build.
  await io();
  const session = await auth();
  if (!session?.user?.id) return null;

  return db.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, role: true },
  });
});

export function homePathFor(role: Role) {
  return role === "TEACHER" ? "/guru" : "/kasus";
}

async function requireRole(role: Role) {
  const user = await getCurrentUser();
  if (!user) redirect("/masuk");
  if (user.role !== role) redirect(homePathFor(user.role));
  return user;
}

export const requireStudent = () => requireRole("STUDENT");
export const requireTeacher = () => requireRole("TEACHER");
