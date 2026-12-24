import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Loading } from "@/components/loading";
import { Page } from "@/components/page";
import { ScoreReport } from "@/components/score-report";
import { SiteHeader } from "@/components/site-header";
import { getAttemptForReview } from "@/lib/attempts";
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
  await requireTeacher();
  const { id } = await params;
  const attempt = await getAttemptForReview(id);
  if (!attempt) notFound();

  const { student, startedAt, finishedAt, steps, allAttempts } = attempt;
  const { title, motor, correctDiagnosis } = attempt.case;
  const backLink = (
    <Link href="/guru" className="btn btn-secondary mt-5 w-full sm:w-auto">
      Kembali ke ringkasan kelas
    </Link>
  );

  return (
    <Page title={student.name}>
      <p className="text-lg">
        {title}, {MOTORS[motor].label.toLowerCase()}
      </p>
      <p className="mt-1 text-muted">
        {finishedAt
          ? `Selesai ${timeFormat.format(finishedAt)} WIB`
          : `Dikerjakan sejak ${timeFormat.format(startedAt)} WIB, belum selesai`}
      </p>
      {allAttempts.length > 1 && (
        <nav aria-label="Percobaan siswa ini" className="mt-4 flex flex-wrap gap-x-6 border-b border-line">
          {allAttempts.map((other, i) => (
            <Link
              key={other.id}
              href={`/tinjau/${other.id}`}
              aria-current={other.id === id ? "page" : undefined}
              className={`inline-flex min-h-11 items-center border-b-4 pt-1 font-semibold ${
                other.id === id ? "border-active" : "border-transparent hover:border-line"
              }`}
            >
              Percobaan {i + 1}
            </Link>
          ))}
        </nav>
      )}
      {steps.length > 0 && <Replay key={id} steps={steps} />}
      <div className="mt-8">
        {finishedAt ? (
          <ScoreReport attempt={attempt}>
            <p className="mt-3">
              Kerusakan yang benar: {DIAGNOSIS_LABELS[correctDiagnosis].toLowerCase()}.
            </p>
            {backLink}
          </ScoreReport>
        ) : (
          <>
            <p>
              {steps.length > 0
                ? "Skor dihitung setelah siswa menyelesaikan kasus ini."
                : "Siswa sudah membuka kasus ini, tetapi belum mengerjakan satu langkah pun."}
            </p>
            {backLink}
          </>
        )}
      </div>
    </Page>
  );
}
