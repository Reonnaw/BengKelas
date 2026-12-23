import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { Loading } from "@/components/loading";
import { getAttempt } from "@/lib/attempts";
import { requireStudent } from "@/lib/session";
import { Workspace } from "./workspace";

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
  if (attempt.finishedAt) redirect(`/hasil/${id}`);

  return (
    <main className="flex h-dvh flex-col">
      <header className="flex items-center justify-between gap-4 border-b border-line px-4 py-1">
        <h1 className="text-lg leading-tight">{attempt.case.complaint}</h1>
        <Link href="/kasus" className="inline-flex min-h-12 items-center font-semibold underline">
          Kembali
        </Link>
      </header>
      <Workspace
        attemptId={attempt.id}
        initialSteps={attempt.steps}
        limits={attempt.case.measurements}
      />
    </main>
  );
}
