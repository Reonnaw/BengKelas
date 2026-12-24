import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Loading } from "@/components/loading";
import { Page } from "@/components/page";
import { SiteHeader } from "@/components/site-header";
import { SubmitButton } from "@/components/submit-button";
import { getCasesWithAttempts, readScore } from "@/lib/attempts";
import { MOTORS, systemPath } from "@/lib/guide";
import { DISC_BRAKE_GUIDE } from "@/lib/guide/disc-brake";
import { totalScore } from "@/lib/scoring";
import { requireStudent } from "@/lib/session";
import brakeImage from "@/public/rem-depan.webp";
import { startCase } from "./actions";

export const metadata: Metadata = { title: "Kasus" };

export default function CasesPage() {
  return (
    <>
      <SiteHeader current="home" />
      <Suspense fallback={<Loading what="kasus" />}>
        <CasesContent />
      </Suspense>
    </>
  );
}

type Case = Awaited<ReturnType<typeof getCasesWithAttempts>>[number];

async function CasesContent() {
  const student = await requireStudent();
  const cases = await getCasesWithAttempts(student.id);

  return (
    <Page title="Kasus servis">
      <p className="text-muted">Dikerjakan oleh {student.name}</p>
      {cases.length === 0 ? (
        <p className="mt-6 border-t border-line pt-6">Belum ada kasus. Minta guru membagikan kasus.</p>
      ) : (
        <ul className="mt-6 border-t border-line">
          {cases.map((serviceCase) => (
            <CaseRow key={serviceCase.id} serviceCase={serviceCase} />
          ))}
        </ul>
      )}
      <p className="mt-6">
        Belum hafal nama komponennya?{" "}
        <Link href={systemPath(MOTORS.MATIC, DISC_BRAKE_GUIDE)} className="link">
          Pelajari part rem dulu
        </Link>
      </p>
    </Page>
  );
}

function CaseRow({ serviceCase: { id, complaint, attempts } }: { serviceCase: Case }) {
  const lastAttempt = attempts.at(0);
  const isFinished = Boolean(lastAttempt?.finishedAt);

  return (
    <li className="grid gap-x-10 gap-y-4 border-b border-line py-6 sm:grid-cols-[1fr_14rem] sm:py-10">
      <div>
        <h2 className="max-w-xl text-2xl sm:text-3xl">{complaint}</h2>
        <p className="mt-2 text-lg tabular-nums">{statusOf(lastAttempt)}</p>
        <form action={startCase} className="mt-5 flex flex-wrap gap-2">
          <input type="hidden" name="caseId" value={id} />
          <SubmitButton label={actionOf(lastAttempt)} pendingLabel="Membuka..." />
          {lastAttempt && isFinished && (
            <Link href={`/hasil/${lastAttempt.id}`} className="btn btn-secondary">
              Lihat hasil
            </Link>
          )}
        </form>
      </div>
      <Image
        src={brakeImage}
        alt=""
        sizes="14rem"
        className="hidden w-full self-center sm:block"
        priority
      />
    </li>
  );
}

type LastAttempt = Case["attempts"][number] | undefined;

function statusOf(attempt: LastAttempt) {
  if (!attempt) return "Belum dikerjakan";
  return attempt.finishedAt
    ? `Selesai, skor ${totalScore(readScore(attempt))} dari 100`
    : "Sedang dikerjakan";
}

function actionOf(attempt: LastAttempt) {
  if (!attempt) return "Mulai kasus";
  return attempt.finishedAt ? "Kerjakan lagi" : "Lanjutkan";
}
