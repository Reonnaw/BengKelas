"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import {
  addStudents,
  createClassroom,
  moveStudent,
  type NewAccount,
  removeStudent,
  resetPassword,
} from "@/lib/classrooms";
import { MAX_NEW_STUDENTS, parseNames } from "@/lib/new-accounts";
import { requireTeacher } from "@/lib/session";

export type FormState = { accounts: NewAccount[]; error: string | null; text: string };

const STUDENT_NOT_FOUND = "Siswa tidak ditemukan. Muat ulang halaman.";

const fail = (error: string, text = ""): FormState => ({ accounts: [], error, text });

export async function saveClassroom(_previous: FormState, form: FormData): Promise<FormState> {
  const teacher = await requireTeacher();
  const [name] = parseNames(String(form.get("name") ?? ""));
  if (!name) return fail("Tulis nama kelasnya.");

  const { id } = await createClassroom(teacher.id, name);
  redirect(`/guru/siswa?kelas=${id}`);
}

export async function saveStudents(_previous: FormState, form: FormData): Promise<FormState> {
  const teacher = await requireTeacher();
  const text = String(form.get("names") ?? "");
  const names = parseNames(text);
  if (names.length === 0) return fail("Tulis minimal satu nama.");
  if (names.length > MAX_NEW_STUDENTS) {
    return fail(`Ada ${names.length} nama. Paling banyak ${MAX_NEW_STUDENTS} nama sekali tambah.`, text);
  }

  const accounts = await addStudents(teacher.id, String(form.get("classroomId") ?? ""), names);
  if (!accounts) return fail("Kelas tidak ditemukan. Muat ulang halaman.", text);
  refresh();
  return { accounts, error: null, text: "" };
}

export async function renewPassword(_previous: FormState, form: FormData): Promise<FormState> {
  const teacher = await requireTeacher();
  const account = await resetPassword(teacher.id, String(form.get("studentId") ?? ""));
  return account ? { accounts: [account], error: null, text: "" } : fail(STUDENT_NOT_FOUND);
}

export async function changeClassroom(_previous: FormState, form: FormData): Promise<FormState> {
  const teacher = await requireTeacher();
  const classroom = await moveStudent(teacher.id, String(form.get("studentId") ?? ""), String(form.get("classroomId") ?? ""));
  if (!classroom) return fail(STUDENT_NOT_FOUND);
  redirect(`/guru/siswa?kelas=${classroom.id}`);
}

export async function deleteStudent(_previous: FormState, form: FormData): Promise<FormState> {
  const teacher = await requireTeacher();
  const isRemoved = await removeStudent(teacher.id, String(form.get("studentId") ?? ""));
  if (!isRemoved) return fail(STUDENT_NOT_FOUND);
  refresh();
  return { accounts: [], error: null, text: "" };
}
