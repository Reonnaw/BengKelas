import type { Metadata } from "next";
import { type ReactNode, Suspense } from "react";
import { Loading } from "@/components/loading";
import { Page } from "@/components/page";
import { SiteHeader } from "@/components/site-header";
import { getClassSummary } from "@/lib/class-summary";
import { requireTeacher } from "@/lib/session";
import { MistakeRanking } from "./mistake-ranking";
import { ScoreTable } from "./score-table";

export const metadata: Metadata = { title: "Kelas" };

export default function ClassPage() {
  return (
    <>
      <SiteHeader current="home" />
      <Suspense fallback={<Loading what="ringkasan kelas" />}>
        <ClassContent />
      </Suspense>
    </>
  );
}

async function ClassContent() {
  await requireTeacher();
  const { students, cases, graded, unfinished, mistakes } = await getClassSummary();

  if (students.length === 0 || cases.length === 0) {
    return (
      <Page title="Ringkasan kelas">
        <p className="mt-6 border-t border-line pt-6">
          Belum ada {students.length === 0 ? "akun siswa" : "kasus"}. Minta pengelola BengKelas
          menambahkannya.
        </p>
      </Page>
    );
  }

  return (
    <Page title="Ringkasan kelas">
      <p className="text-lg">
        {students.length} siswa, masing-masing {cases.length} kasus. Yang sudah selesai{" "}
        {graded.length} dari {students.length * cases.length}.
      </p>
      <Section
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
      </Section>
      <Section title="Skor siswa" note="Skor terakhir di tiap kasus. Tekan skornya untuk meninjau langkah siswa.">
        <ScoreTable students={students} cases={cases} graded={graded} unfinished={unfinished} />
      </Section>
    </Page>
  );
}

function Section({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <section className="mt-6 grid gap-x-16 gap-y-4 border-t border-line pt-6 not-last:pb-8 lg:grid-cols-[16rem_1fr]">
      <div className="lg:sticky lg:top-6 lg:self-start">
        <h2 className="text-2xl sm:text-3xl">{title}</h2>
        <p className="mt-2 text-muted">{note}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
