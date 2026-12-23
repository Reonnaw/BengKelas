import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BrakeView } from "@/components/brake/brake-view";
import { Loading } from "@/components/loading";
import { getAttempt } from "@/lib/attempts";
import { requireStudent } from "@/lib/session";

export const metadata: Metadata = { title: "Ruang praktik" };

export default function PracticePage({ params }: PageProps<"/praktik/[id]">) {
  return (
    <Suspense fallback={<Loading what="ruang praktik" />}>
      <PracticeContent params={params} />
    </Suspense>
  );
}

async function PracticeContent({ params }: Pick<PageProps<"/praktik/[id]">, "params">) {
  const student = await requireStudent();
  const { id } = await params;
  const attempt = await getAttempt(student.id, id);
  if (!attempt) notFound();

  return (
    <main className="flex h-dvh flex-col">
      <header className="border-b border-line px-4 py-2">
        <Link href="/kasus" className="inline-flex min-h-12 items-center font-semibold underline">
          Keluar
        </Link>
        <h1 className="text-xl">{attempt.case.complaint}</h1>
      </header>
      <div className="min-h-0 flex-1">
        <BrakeView />
      </div>
    </main>
  );
}
