import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountBar } from "@/components/account-bar";
import { Loading } from "@/components/loading";
import { Page } from "@/components/page";
import { requireTeacher } from "@/lib/session";

export const metadata: Metadata = { title: "Guru" };

export default function TeacherPage() {
  return (
    <Suspense fallback={<Loading what="halaman guru" />}>
      <TeacherContent />
    </Suspense>
  );
}

async function TeacherContent() {
  const teacher = await requireTeacher();

  return (
    <>
      <AccountBar name={teacher.name} />
      <Page title="Halaman guru">
        <p>Belum ada yang bisa ditinjau di sini. Siswa sudah bisa mengerjakan kasus dari akunnya.</p>
      </Page>
    </>
  );
}
