import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Loading } from "@/components/loading";
import { Page } from "@/components/page";
import { ScoreHistory } from "@/components/score-history";
import { ScoreReport } from "@/components/score-report";
import { SiteHeader } from "@/components/site-header";
import { getAttemptForReview } from "@/lib/attempts";
import { findVisiblePads } from "@/lib/brake";
import { MOTORS } from "@/lib/guide";
import { DIAGNOSIS_LABELS } from "@/lib/practice";
import { requireTeacher } from "@/lib/session";
import { Replay } from "./replay";

export const metadata: Metadata = { title: "Tinjau langkah" };

const timeFormat = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "Asia/Jakarta",
});

export default function ReviewPage({ params }: PageProps<"/tinjau/[id]">) {
  return (
    <>
      <SiteHeader current="home" />
      <Suspense fallback={<Loading what="langkah siswa" />}>
        <ReviewContent params={params} />
      </Suspense>
    </>
  );
}

async function ReviewContent({ params }: Pick<PageProps<"/tinjau/[id]">, "params">) {
  const teacher = await requireTeacher();
  const { id } = await params;
  const attempt = await getAttemptForReview(teacher.id, id);
  if (!attempt) notFound();

  const { student, startedAt, finishedAt, steps, history } = attempt;
  const { title, motor, correctDiagnosis } = attempt.case;
  const answerAndBackLink = (
    <>
      <p className="text-lg">Kerusakan yang benar: {DIAGNOSIS_LABELS[correctDiagnosis].toLowerCase()}.</p>
      <Link href={`/guru?kelas=${student.classroomId}`} className="btn btn-secondary mt-4 w-full focus-visible:outline-white sm:w-auto">
        Kembali ke ringkasan kelas
      </Link>
    </>
  );

  return (
    <Page
      title={student.name}
      intro={
        <>
          <p className="text-lg">
            {title}, {MOTORS[motor].label.toLowerCase()}
          </p>
          <p className="mt-1 text-muted">
            {finishedAt
              ? `Selesai ${timeFormat.format(finishedAt)} WIB`
              : `Dikerjakan sejak ${timeFormat.format(startedAt)} WIB, belum selesai`}
          </p>
          <ScoreHistory attempts={history} path="/tinjau" currentId={id} />
        </>
      }
    >
      {steps.length > 0 && <Replay key={id} steps={steps} motor={motor} pads={findVisiblePads(attempt.case.measurements)} />}
      <div className="mt-8">
        {finishedAt ? (
          <ScoreReport attempt={attempt}>{answerAndBackLink}</ScoreReport>
        ) : (
          <>
            <p>
              {steps.length > 0
                ? "Skor dihitung setelah siswa menyelesaikan kasus ini."
                : "Siswa sudah membuka kasus ini, tetapi belum mengerjakan satu langkah pun."}
            </p>
            {answerAndBackLink}
          </>
        )}
      </div>
    </Page>
  );
}
