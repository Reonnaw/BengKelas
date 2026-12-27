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
    select: {
      id: true,
      name: true,
      username: true,
      _count: { select: { attempts: { where: { finishedAt: { not: null } } } } },
    },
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

const isTaughtBy = (teacherId: string, studentId: string) => {
  return { id: studentId, role: "STUDENT" as const, classroom: taughtBy(teacherId) };
};

/** Kosong jika siswanya tidak ada di kelas guru ini. */
export async function resetPassword(teacherId: string, studentId: string): Promise<NewAccount | null> {
  const student = await db.user.findFirst({
    where: isTaughtBy(teacherId, studentId),
    select: { name: true, username: true },
  });
  if (!student) return null;

  const password = createPassword();
  await db.user.update({ where: { id: studentId }, data: { passwordHash: hashPassword(password) } });
  return { ...student, password };
}

/** Kosong jika siswa atau kelas tujuannya bukan milik guru ini. */
export async function moveStudent(teacherId: string, studentId: string, classroomId: string): Promise<Classroom | null> {
  const classroom = await db.classroom.findFirst({
    where: { id: classroomId, ...taughtBy(teacherId) },
    select: { id: true, name: true },
  });
  if (!classroom) return null;

  const { count } = await db.user.updateMany({ where: isTaughtBy(teacherId, studentId), data: { classroomId } });
  return count > 0 ? classroom : null;
}

/**
 * Catatan langkah tidak bisa dihapus dari basis data. Jadi yang dihapus adalah nama, username, dan kata sandinya,
 * dan siswa tanpa kelas tidak bisa masuk lagi.
 */
export async function removeStudent(teacherId: string, studentId: string): Promise<boolean> {
  const { count } = await db.user.updateMany({
    where: isTaughtBy(teacherId, studentId),
    data: {
      name: "Siswa dihapus",
      username: `dihapus-${studentId}`,
      passwordHash: hashPassword(createPassword()),
      classroomId: null,
    },
  });
  return count > 0;
}
