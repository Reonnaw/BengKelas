"use client";

import { useActionState, useState } from "react";
import { SubmitButton } from "@/components/submit-button";
import type { Classroom } from "@/lib/classrooms";
import {
  changeClassroom,
  deleteStudent,
  type FormState,
  renewPassword,
  saveClassroom,
  saveStudents,
} from "./actions";

const EMPTY: FormState = { accounts: [], error: null, text: "" };
const FIELD = "mt-1 block w-full rounded-base border border-muted bg-white px-3 font-normal hover:border-ink";

function ErrorText({ children }: { children: string | null }) {
  return children && <p role="alert" className="mt-2 text-wrong">{children}</p>;
}

export function ClassroomForm() {
  const [state, action] = useActionState(saveClassroom, EMPTY);
  return (
    <form action={action} className="max-w-md">
      <label className="block font-semibold">
        Nama kelas
        <input name="name" required maxLength={60} placeholder="XI TSM 1" className={`${FIELD} min-h-12`} />
      </label>
      <ErrorText>{state.error}</ErrorText>
      <div className="mt-3">
        <SubmitButton label="Buat kelas" pendingLabel="Membuat..." />
      </div>
    </form>
  );
}

export function StudentsForm({ classroomId }: { classroomId: string }) {
  const [state, action] = useActionState(saveStudents, EMPTY);
  return (
    <>
      <form action={action} className="max-w-md">
        <input type="hidden" name="classroomId" value={classroomId} />
        <label className="block font-semibold">
          Nama siswa, satu nama per baris
          <textarea name="names" required rows={5} placeholder={"Budi Santoso\nSiti Aminah"} defaultValue={state.text} className={`${FIELD} py-2`} />
        </label>
        <ErrorText>{state.error}</ErrorText>
        <div className="mt-3">
          <SubmitButton label="Buat akun siswa" pendingLabel="Membuat akun..." />
        </div>
      </form>
      <div role="status">
        {state.accounts.length > 0 && (
          <div className="mt-6 border border-ink bg-white p-4">
            <h3 className="text-xl">{state.accounts.length} akun baru</h3>
            <p className="mt-1">
              Salin sekarang, lalu bagikan ke siswanya. Setelah halaman ini ditutup, kata sandinya tidak bisa dilihat lagi.
            </p>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-ink">
                    {["Nama", "Username", "Kata sandi"].map((title) => (
                      <th key={title} scope="col" className="py-2 pr-4 font-semibold">
                        {title}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {state.accounts.map(({ name, username, password }) => (
                    <tr key={username} className="border-b border-line">
                      <td className="py-2 pr-4">{name}</td>
                      <td className="py-2 pr-4 font-semibold">{username}</td>
                      <td className="py-2 font-semibold">{password}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

type StudentActionsProps = {
  student: { id: string; name: string };
  /** Kelas lain yang diajar guru ini. */
  otherClassrooms: readonly Classroom[];
};

/** Semua yang bisa dilakukan guru pada satu akun siswa. */
export function StudentActions({ student, otherClassrooms }: StudentActionsProps) {
  return (
    <div className="grid gap-5 pt-2 pb-6 sm:grid-cols-2">
      <PasswordForm studentId={student.id} />
      {otherClassrooms.length > 0 && <MoveForm studentId={student.id} classrooms={otherClassrooms} />}
      <RemoveForm student={student} />
    </div>
  );
}

function PasswordForm({ studentId }: { studentId: string }) {
  const [state, action, isPending] = useActionState(renewPassword, EMPTY);
  const [account] = state.accounts;
  return (
    <form action={action}>
      <input type="hidden" name="studentId" value={studentId} />
      <p>Kata sandi lama langsung tidak berlaku.</p>
      <button disabled={isPending} className="btn btn-secondary mt-2">
        {isPending ? "Mengganti..." : "Ganti kata sandi"}
      </button>
      <p role="status" className="mt-2 empty:hidden">
        {account && (
          <>
            Kata sandi baru: <strong>{account.password}</strong>. Salin sekarang.
          </>
        )}
      </p>
      <ErrorText>{state.error}</ErrorText>
    </form>
  );
}

function MoveForm({ studentId, classrooms }: { studentId: string; classrooms: readonly Classroom[] }) {
  const [state, action, isPending] = useActionState(changeClassroom, EMPTY);
  return (
    <form action={action}>
      <input type="hidden" name="studentId" value={studentId} />
      <label className="block">
        Pindah ke kelas
        <span className="mt-1 flex gap-2">
          <select name="classroomId" className="min-h-12 min-w-0 flex-1 rounded-base border border-muted bg-white px-3 hover:border-ink">
            {classrooms.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
          <button disabled={isPending} className="btn btn-secondary">
            {isPending ? "Memindah..." : "Pindahkan"}
          </button>
        </span>
      </label>
      <ErrorText>{state.error}</ErrorText>
    </form>
  );
}

function RemoveForm({ student }: Pick<StudentActionsProps, "student">) {
  const [state, action, isPending] = useActionState(deleteStudent, EMPTY);
  const [isConfirming, setIsConfirming] = useState(false);

  if (!isConfirming) {
    return (
      <div>
        <button type="button" className="btn btn-secondary text-wrong" onClick={() => setIsConfirming(true)}>
          Hapus siswa
        </button>
      </div>
    );
  }

  return (
    <form action={action} className="sm:col-span-2">
      <input type="hidden" name="studentId" value={student.id} />
      <p role="alert" className="max-w-prose">
        Hapus {student.name}? Akunnya tidak bisa dipakai masuk lagi dan pekerjaannya hilang dari kelas ini. Ini tidak bisa
        dibatalkan.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button disabled={isPending} className="btn border-wrong bg-wrong text-white enabled:hover:border-ink enabled:hover:bg-ink">
          {isPending ? "Menghapus..." : `Ya, hapus ${student.name}`}
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => setIsConfirming(false)}>
          Batal
        </button>
      </div>
      <ErrorText>{state.error}</ErrorText>
    </form>
  );
}
