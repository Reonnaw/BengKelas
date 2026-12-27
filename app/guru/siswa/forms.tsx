"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/submit-button";
import { type FormState, renewPassword, saveClassroom, saveStudents } from "./actions";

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
          <textarea name="names" required rows={5} defaultValue={state.text} className={`${FIELD} py-2`} />
        </label>
        <ErrorText>{state.error}</ErrorText>
        <div className="mt-3">
          <SubmitButton label="Buat akun siswa" pendingLabel="Membuat akun..." />
        </div>
      </form>
      <div role="status">
        {state.accounts.length > 0 && (
          <div className="mt-6 border border-ink p-4">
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

export function PasswordForm({ studentId, name }: { studentId: string; name: string }) {
  const [state, action, isPending] = useActionState(renewPassword, EMPTY);
  const [account] = state.accounts;
  return (
    <form action={action} className="flex flex-wrap items-center justify-end gap-x-4">
      <input type="hidden" name="studentId" value={studentId} />
      <span role="status">
        {account && (
          <>
            Kata sandi baru: <strong>{account.password}</strong>
          </>
        )}
      </span>
      <ErrorText>{state.error}</ErrorText>
      <button aria-label={`Ganti kata sandi ${name}`} disabled={isPending} className="link min-h-11 cursor-pointer">
        {isPending ? "Mengganti..." : "Ganti kata sandi"}
      </button>
    </form>
  );
}
