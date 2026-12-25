import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Loading } from "@/components/loading";
import { Page } from "@/components/page";
import { ScoreHistory } from "@/components/score-history";
import { ScoreReport } from "@/components/score-report";
import { SiteHeader } from "@/components/site-header";
import { getFinishedAttempt } from "@/lib/attempts";
import { DIAGNOSIS_LABELS, replaySteps } from "@/lib/practice";
import { requireStudent } from "@/lib/session";

export const metadata: Metadata = { title: "Hasil" };

export default function ResultPage({ params }: PageProps<"/hasil/[id]">) {
  return (
    <>
      <SiteHeader current="home" />
      <Suspense fallback={<Loading what="hasil" />}>
        <ResultContent params={params} />
      </Suspense>
    </>
  );
}

async function ResultContent({ params }: Pick<PageProps<"/hasil/[id]">, "params">) {
  const student = await requireStudent();
  const { id } = await params;
  const attempt = await getFinishedAttempt(student.id, id);
  if (!attempt) notFound();

  const { correctDiagnosis } = attempt.case;
  const cause = DIAGNOSIS_LABELS[correctDiagnosis].toLowerCase();

  return (
    <Page title={attempt.case.title}>
      <ScoreHistory attempts={attempt.history} path="/hasil" currentId={id} />
      <div className="mt-6 border-t border-line pt-6">
        <ScoreReport attempt={attempt}>
          <p className="mt-3">
            {replaySteps(attempt.steps).diagnosis === correctDiagnosis
              ? `Diagnosismu tepat: ${cause}.`
              : `Diagnosismu belum tepat. Penyebabnya ${cause}.`}
          </p>
          <Link href="/kasus" className="btn btn-primary mt-5 w-full sm:w-auto">
            Kembali ke daftar kasus
          </Link>
        </ScoreReport>
      </div>
    </Page>
  );
}
