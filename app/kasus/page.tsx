import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Fact } from "@/components/fact";
import { Loading } from "@/components/loading";
import { MotorImage } from "@/components/motor-image";
import { Page } from "@/components/page";
import { ScoreHistory } from "@/components/score-history";
import { SiteHeader } from "@/components/site-header";
import { SubmitButton } from "@/components/submit-button";
import { getCasesWithHistory } from "@/lib/attempts";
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
    <Page
      title="Kasus servis"
      intro={
        <p className="max-w-prose text-lg">
          Dikerjakan oleh {student.name}. Kalau kasusnya dikerjakan lagi, penyebabnya berganti.
        </p>
      }
    >
      {cases.length === 0 ? (
        <p>Belum ada kasus. Minta pengelola BengKelas menambahkannya.</p>
      ) : (
        <ul className="space-y-10 lg:space-y-14">
          {cases.map((serviceCase) => (
            <CaseRow key={serviceCase.motor} serviceCase={serviceCase} />
          ))}
        </ul>
      )}
      <p className="mt-10 border-t border-line pt-6">
        Belum hafal nama komponennya?{" "}
        <Link href={systemPath(MOTORS.MATIC, DISC_BRAKE_GUIDE)} className="link">
          Pelajari part rem dulu
        </Link>
      </p>
    </Page>
  );
}

function CaseRow({ serviceCase: { motor, complaint, history } }: { serviceCase: Case }) {
  const finished = history.filter(({ total }) => total !== null);
  const lastFinished = finished.at(-1);
  const isOngoing = finished.length < history.length;

  return (
    <li className="grid gap-x-10 gap-y-5 md:grid-cols-[1fr_1fr] md:items-center lg:gap-x-14">
      <div className="bg-panel px-6 py-4">
        <MotorImage motorId={motor} sizes="(min-width: 48rem) 28rem, 100vw" className="mx-auto w-full max-w-md" />
      </div>
      <div>
        <h2 className="text-3xl lg:text-4xl">{complaint}</h2>
        <dl className="mt-4 border-t border-ink">
          <Fact label="Motor">{MOTORS[motor].label}</Fact>
          <Fact label="Status">{isOngoing ? "Sedang dikerjakan" : lastFinished ? "Selesai" : "Belum dikerjakan"}</Fact>
          {lastFinished && <Fact label="Skor terakhir">{lastFinished.total} dari 100</Fact>}
        </dl>
        <form action={startCase} className="mt-5 flex flex-wrap gap-2">
          <input type="hidden" name="motor" value={motor} />
          <SubmitButton
            label={isOngoing ? "Lanjutkan" : lastFinished ? "Kerjakan lagi" : "Mulai kasus"}
            pendingLabel="Membuka..."
          />
          {lastFinished && (
            <Link href={`/hasil/${lastFinished.id}`} className="btn btn-secondary">
              Lihat hasil
            </Link>
          )}
        </form>
        <ScoreHistory attempts={finished} path="/hasil" />
      </div>
    </li>
  );
}
