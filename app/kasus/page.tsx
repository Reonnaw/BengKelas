import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Loading } from "@/components/loading";
import { MotorImage } from "@/components/motor-image";
import { Page } from "@/components/page";
import { ScoreHistory } from "@/components/score-history";
import { SiteHeader } from "@/components/site-header";
import { SubmitButton } from "@/components/submit-button";
import { type AttemptSummary, getCasesWithHistory } from "@/lib/attempts";
import { MOTORS, systemPath } from "@/lib/guide";
import { DISC_BRAKE_GUIDE } from "@/lib/guide/disc-brake";
import { requireStudent } from "@/lib/session";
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

type Case = Awaited<ReturnType<typeof getCasesWithHistory>>[number];

async function CasesContent() {
  const student = await requireStudent();
  const cases = await getCasesWithHistory(student.id);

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

function CaseRow({ serviceCase: { id, motor, complaint, history } }: { serviceCase: Case }) {
  const lastAttempt = history.at(-1);
  const finished = history.filter(({ total }) => total !== null);
  const lastFinished = finished.at(-1);

  return (
    <li className="grid gap-x-10 gap-y-4 border-b border-line py-6 sm:grid-cols-[1fr_14rem] sm:py-10">
      <div>
        <h2 className="max-w-xl text-2xl sm:text-3xl">{complaint}</h2>
        <p className="mt-2 text-lg tabular-nums">
          {MOTORS[motor].label}, {statusOf(lastAttempt, lastFinished)}
        </p>
        <form action={startCase} className="mt-5 flex flex-wrap gap-2">
          <input type="hidden" name="caseId" value={id} />
          <SubmitButton label={actionOf(lastAttempt)} pendingLabel="Membuka..." />
          {lastFinished && (
            <Link href={`/hasil/${lastFinished.id}`} className="btn btn-secondary">
              Lihat hasil
            </Link>
          )}
        </form>
        <ScoreHistory attempts={finished} path="/hasil" />
      </div>
      <MotorImage motorId={motor} sizes="14rem" className="hidden w-full self-center sm:block" />
    </li>
  );
}

function statusOf(lastAttempt?: AttemptSummary, lastFinished?: AttemptSummary) {
  if (!lastAttempt) return "belum dikerjakan";
  if (!lastFinished) return "sedang dikerjakan";
  return lastAttempt === lastFinished
    ? `selesai dengan skor ${lastFinished.total} dari 100`
    : `sedang dikerjakan lagi, skor terakhir ${lastFinished.total} dari 100`;
}

function actionOf(lastAttempt?: AttemptSummary) {
  if (!lastAttempt) return "Mulai kasus";
  return lastAttempt.total === null ? "Lanjutkan" : "Kerjakan lagi";
}
