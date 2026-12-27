import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Loading } from "@/components/loading";
import { Page } from "@/components/page";
import { SiteHeader } from "@/components/site-header";
import { chooseClassroom, getClassrooms, getStudents } from "@/lib/classrooms";
import { requireTeacher } from "@/lib/session";
import { ClassTabs } from "../class-tabs";
import { ClassroomForm, StudentActions, StudentsForm } from "./forms";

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
    <Page
      title="Kelola siswa"
      intro={
        classroom ? (
          <>
            <ClassTabs classrooms={classrooms} currentId={classroom.id} path="/guru/siswa" />
            <p className="text-lg">
              {students.length} siswa di {classroom.name}. Buka namanya untuk mengganti kata sandi, memindah kelas, atau
              menghapus.
            </p>
            <Link href={`/guru?kelas=${classroom.id}`} className="btn btn-secondary mt-4">
              Lihat ringkasan kelas
            </Link>
          </>
        ) : (
          <p className="text-lg">Buat kelasnya dulu, lalu tambahkan siswa.</p>
        )
      }
    >
      <div className="grid gap-x-14 gap-y-10 lg:grid-cols-[1fr_24rem] lg:items-start">
        {classroom && (
          <section>
            <h2 className="text-3xl">Daftar siswa</h2>
            {students.length === 0 ? (
              <p className="mt-3">Belum ada siswa di kelas ini. Tulis namanya di Tambah siswa.</p>
            ) : (
              <ul className="mt-3 border-t border-ink">
                {students.map(({ id, name, username, _count }) => (
                  <li key={id} className="border-b border-line">
                    <details className="group">
                      <summary className="-mx-3 grid cursor-pointer list-none grid-cols-[1fr_auto] items-center gap-x-6 px-3 py-3 hover:bg-panel [&::-webkit-details-marker]:hidden">
                        <span>
                          <span className="block text-lg leading-snug font-semibold">{name}</span>
                          <span className="block text-muted">
                            {username},{" "}
                            {_count.attempts > 0 ? `${_count.attempts} pengerjaan selesai` : "belum menyelesaikan kasus"}
                          </span>
                        </span>
                        <span className="link">
                          <span className="group-open:hidden">Kelola</span>
                          <span className="hidden group-open:inline">Tutup</span>
                        </span>
                      </summary>
                      <StudentActions
                        student={{ id, name }}
                        otherClassrooms={classrooms.filter((other) => other.id !== classroom.id)}
                      />
                    </details>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
        <div className="space-y-8 bg-panel p-5 sm:p-7">
          {classroom && (
            <section>
              <h2 className="text-2xl">Tambah siswa</h2>
              <p className="mt-1 mb-4">Username dan kata sandinya dibuatkan. Siswa masuk memakai keduanya.</p>
              <StudentsForm key={classroom.id} classroomId={classroom.id} />
            </section>
          )}
          <section className="border-line not-first:border-t not-first:pt-7">
            <h2 className="text-2xl">Buat kelas</h2>
            <p className="mt-1 mb-4">Hanya kamu yang bisa melihat kelas yang kamu buat.</p>
            <ClassroomForm />
          </section>
        </div>
      </div>
    </Page>
  );
}
