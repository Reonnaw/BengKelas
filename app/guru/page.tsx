import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/loading";
import { Page } from "@/components/page";
import { SiteHeader } from "@/components/site-header";
import { requireTeacher } from "@/lib/session";

export const metadata: Metadata = { title: "Guru" };

export default function TeacherPage() {
  return (
    <>
      <SiteHeader current="home" />
      <Suspense fallback={<Loading what="halaman guru" />}>
        <TeacherContent />
      </Suspense>
    </>
  );
}

async function TeacherContent() {
  const teacher = await requireTeacher();

  return (
    <Page title="Halaman guru">
      <p className="text-muted">Masuk sebagai {teacher.name}</p>
      <p className="mt-6 max-w-prose border-t border-line pt-6">
        Belum ada yang bisa ditinjau di sini. Siswa sudah bisa mengerjakan kasus dari akunnya.
      </p>
    </Page>
  );
}
