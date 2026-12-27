import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Loading } from "@/components/loading";
import { Page } from "@/components/page";
import { SiteHeader } from "@/components/site-header";
import { getClassSummary } from "@/lib/class-summary";
import { chooseClassroom, getClassrooms } from "@/lib/classrooms";
import { requireTeacher } from "@/lib/session";
import { ClassTabs } from "./class-tabs";
import { MistakeRanking } from "./mistake-ranking";
import { MotorProgress } from "./motor-progress";
import { ScoreTable } from "./score-table";
import { ClassSection } from "./section";

export const metadata: Metadata = { title: "Kelas" };

type ClassPageProps = PageProps<"/guru">;

export default function ClassPage({ searchParams }: ClassPageProps) {
  return (
    <>
      <SiteHeader current="home" />
      <Suspense fallback={<Loading what="ringkasan kelas" />}>
        <ClassContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function ClassContent({ searchParams }: Pick<ClassPageProps, "searchParams">) {
  const teacher = await requireTeacher();
  const classrooms = await getClassrooms(teacher.id);
  const classroom = chooseClassroom(classrooms, (await searchParams).kelas);
  if (!classroom) {
    return (
      <Page title="Ringkasan kelas" intro={<p>Kamu belum punya kelas. Buat kelasnya, lalu tambahkan siswa.</p>}>
        <Link href="/guru/siswa" className="btn btn-primary">
          Buat kelas
        </Link>
      </Page>
    );
  }

  const { students, cases, graded, unfinished, mistakes } = await getClassSummary(classroom.id);
  const tabs = <ClassTabs classrooms={classrooms} currentId={classroom.id} path="/guru" />;
  const manageLink = (
    <Link href={`/guru/siswa?kelas=${classroom.id}`} className="btn btn-secondary mt-4">
      Kelola siswa
    </Link>
  );
  if (students.length === 0 || cases.length === 0) {
    return (
      <Page title={classroom.name} intro={tabs}>
        <p>
          {students.length === 0
            ? "Belum ada siswa di kelas ini."
            : "Belum ada kasus. Minta pengelola BengKelas menambahkannya."}
        </p>
        {manageLink}
      </Page>
    );
  }

  return (
    <Page
      title={classroom.name}
      intro={
        <>
          {tabs}
          <p className="text-lg">
            {students.length} siswa, masing-masing {cases.length} kasus. Yang sudah selesai{" "}
            {graded.length} dari {students.length * cases.length}.
          </p>
          {manageLink}
          <MotorProgress students={students} cases={cases} graded={graded} />
        </>
      }
    >
      <ClassSection
        title="Kesalahan tersering"
        note="Dihitung dari pengerjaan terakhir tiap siswa. Satu kotak mewakili satu siswa."
      >
        {mistakes.length > 0 ? (
          <MistakeRanking mistakes={mistakes} students={students} />
        ) : (
          <p>
            {graded.length > 0
              ? "Tidak ada kesalahan di kasus yang sudah selesai."
              : "Belum ada kasus yang selesai. Kesalahan muncul di sini setelah siswa menyelesaikan kasus pertamanya."}
          </p>
        )}
      </ClassSection>
      <ClassSection title="Skor siswa" note="Skor terakhir di tiap kasus. Tekan skornya untuk meninjau langkah siswa.">
        <ScoreTable students={students} cases={cases} graded={graded} unfinished={unfinished} />
      </ClassSection>
    </Page>
  );
}
