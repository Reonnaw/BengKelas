import "server-only";
import { db } from "@/lib/db";
import { createPassword, createUsernames, toUsername } from "@/lib/new-accounts";
import { hashPassword } from "@/lib/password";

export type Classroom = { id: string; name: string };

/** Akun yang baru dibuat. Kata sandinya hanya ada di sini, karena yang disimpan hanya hash-nya. */
export type NewAccount = { name: string; username: string; password: string };

/** Guru hanya bisa membuka kelas yang diajarnya. */
const taughtBy = (teacherId: string) => ({ teachers: { some: { id: teacherId } } });

export function getClassrooms(teacherId: string): Promise<Classroom[]> {
  return db.classroom.findMany({
    where: taughtBy(teacherId),
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
}

/** Kelas dari alamat halaman. Alamat yang tidak dikenal membuka kelas pertama. */
export function chooseClassroom(classrooms: readonly Classroom[], id: unknown): Classroom | undefined {
  return classrooms.find((classroom) => classroom.id === id) ?? classrooms[0];
}

export function getStudents(classroomId: string) {
  return db.user.findMany({
    where: { role: "STUDENT", classroomId },
    orderBy: { name: "asc" },
    select: { id: true, name: true, username: true },
  });
}

export function createClassroom(teacherId: string, name: string) {
  return db.classroom.create({ data: { name, teachers: { connect: { id: teacherId } } }, select: { id: true } });
}

/** Kosong jika kelasnya bukan milik guru ini. */
export async function addStudents(teacherId: string, classroomId: string, names: string[]): Promise<NewAccount[] | null> {
  const classroom = await db.classroom.findFirst({ where: { id: classroomId, ...taughtBy(teacherId) } });
  if (!classroom) return null;

  const similar = await db.user.findMany({
    where: { OR: names.map((name) => ({ username: { startsWith: toUsername(name) } })) },
    select: { username: true },
  });
  const usernames = createUsernames(names, new Set(similar.map(({ username }) => username)));
  const accounts = names.map((name, i) => ({ name, username: usernames[i], password: createPassword() }));
  await db.user.createMany({
    data: accounts.map(({ name, username, password }) => {
      return { name, username, passwordHash: hashPassword(password), role: "STUDENT" as const, classroomId };
    }),
  });
  return accounts;
}

/** Kosong jika siswanya tidak ada di kelas guru ini. */
export async function resetPassword(teacherId: string, studentId: string): Promise<NewAccount | null> {
  const student = await db.user.findFirst({
    where: { id: studentId, role: "STUDENT", classroom: taughtBy(teacherId) },
    select: { name: true, username: true },
  });
  if (!student) return null;

  const password = createPassword();
  await db.user.update({ where: { id: studentId }, data: { passwordHash: hashPassword(password) } });
  return { ...student, password };
}
