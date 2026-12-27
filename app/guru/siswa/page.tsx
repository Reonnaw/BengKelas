import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Loading } from "@/components/loading";
import { Page } from "@/components/page";
import { SiteHeader } from "@/components/site-header";
import { chooseClassroom, getClassrooms, getStudents } from "@/lib/classrooms";
import { requireTeacher } from "@/lib/session";
import { ClassTabs } from "../class-tabs";
import { ClassSection } from "../section";
import { ClassroomForm, PasswordForm, StudentsForm } from "./forms";

export const metadata: Metadata = { title: "Kelola siswa" };

type StudentsPageProps = PageProps<"/guru/siswa">;

export default function StudentsPage({ searchParams }: StudentsPageProps) {
  return (
    <>
      <SiteHeader current="home" />
      <Suspense fallback={<Loading what="daftar siswa" />}>
        <StudentsContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function StudentsContent({ searchParams }: Pick<StudentsPageProps, "searchParams">) {
  const teacher = await requireTeacher();
  const classrooms = await getClassrooms(teacher.id);
  const classroom = chooseClassroom(classrooms, (await searchParams).kelas);
  const students = classroom ? await getStudents(classroom.id) : [];

  return (
    <Page title="Kelola siswa">
      {classroom && (
        <>
          <ClassTabs classrooms={classrooms} currentId={classroom.id} path="/guru/siswa" />
          <Link href={`/guru?kelas=${classroom.id}`} className="link inline-flex min-h-11 items-center">
            Kembali ke ringkasan kelas
          </Link>
          <ClassSection title={classroom.name} note={`${students.length} siswa. Kalau ada yang lupa kata sandi, ganti di sini.`}>
            {students.length === 0 ? (
              <p>Belum ada siswa di kelas ini. Tulis namanya di bawah.</p>
            ) : (
              <ul className="border-t border-line">
                {students.map(({ id, name, username }) => (
                  <li key={id} className="flex flex-wrap items-center justify-between gap-x-6 border-b border-line py-1">
                    <span>
                      {name} <span className="text-muted">{username}</span>
                    </span>
                    <PasswordForm studentId={id} name={name} />
                  </li>
                ))}
              </ul>
            )}
          </ClassSection>
          <ClassSection title="Tambah siswa" note="Username dan kata sandinya dibuatkan. Siswa masuk memakai keduanya.">
            <StudentsForm key={classroom.id} classroomId={classroom.id} />
          </ClassSection>
        </>
      )}
      <ClassSection title="Buat kelas" note="Hanya kamu yang bisa melihat kelas yang kamu buat.">
        <ClassroomForm />
      </ClassSection>
    </Page>
  );
}
