import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { BackIcon } from "@/components/icons";
import { Loading } from "@/components/loading";
import { getAttempt } from "@/lib/attempts";
import { MOTORS } from "@/lib/guide";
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
      <header className="flex items-center gap-2 border-b border-line px-2 py-1">
        <Link
          href="/kasus"
          aria-label="Kembali ke daftar kasus"
          title="Kembali ke daftar kasus"
          className="flex size-12 shrink-0 items-center justify-center rounded-base hover:bg-panel"
        >
          <BackIcon />
        </Link>
        <h1 className="text-lg leading-tight">
          <span className="text-muted">Keluhan {MOTORS[attempt.motor].label.toLowerCase()}:</span>{" "}
          {attempt.complaint}
        </h1>
      </header>
      <Workspace
        attemptId={attempt.id}
        motor={attempt.motor}
        initialSteps={attempt.steps}
        limits={attempt.limits}
        pads={attempt.pads}
      />
    </main>
  );
}
