import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { type ReactNode, Suspense } from "react";
import { AccountBar } from "@/components/account-bar";
import { Loading } from "@/components/loading";
import { Page } from "@/components/page";
import { getFinishedAttempt, readScore } from "@/lib/attempts";
import { COMPONENT_LABELS, formatMm, TOOLS } from "@/lib/brake";
import { describeTriedStep, DIAGNOSIS_LABELS, listLabels, replaySteps } from "@/lib/practice";
import { MAX_SCORE, totalScore } from "@/lib/scoring";
import { requireStudent } from "@/lib/session";

export const metadata: Metadata = { title: "Hasil" };

export default function ResultPage({ params }: PageProps<"/hasil/[id]">) {
  return (
    <Suspense fallback={<Loading what="hasil" />}>
      <ResultContent params={params} />
    </Suspense>
  );
}

async function ResultContent({ params }: Pick<PageProps<"/hasil/[id]">, "params">) {
  const student = await requireStudent();
  const { id } = await params;
  const attempt = await getFinishedAttempt(student.id, id);
  if (!attempt) notFound();

  const score = readScore(attempt);
  const { correctDiagnosis, partsToReplace, measurements } = attempt.case;
  const { diagnosis, evidence, readings, replaced } = replaySteps(attempt.steps);
  const rejectedSteps = attempt.steps.filter(({ accepted }) => !accepted);

  return (
    <>
      <AccountBar name={student.name} />
      <Page title={`Hasil: ${attempt.case.title}`}>
        <p className="font-heading text-5xl font-semibold">
          {totalScore(score)} <span className="text-xl">dari 100</span>
        </p>

        <Section title="Diagnosis" score={score.diagnosis} max={MAX_SCORE.diagnosis}>
          <li>
            Diagnosismu: {diagnosis ? DIAGNOSIS_LABELS[diagnosis] : "tidak ada"}.{" "}
            <Mark isCorrect={diagnosis === correctDiagnosis} />
          </li>
          {diagnosis !== correctDiagnosis && (
            <li>Penyebab sebenarnya: {DIAGNOSIS_LABELS[correctDiagnosis]}.</li>
          )}
          {measurements
            .filter(({ component }) => evidence.includes(component))
            .map(({ component, actualMm, limitMm }) => (
              <li key={component}>
                Bukti {listLabels([component])}: {actualMm < limitMm ? "di bawah" : "masih di atas"}{" "}
                batas {formatMm(limitMm, "VERNIER_CALIPER")}.{" "}
                <Mark isCorrect={actualMm < limitMm} />
              </li>
            ))}
        </Section>

        <Section title="Urutan kerja" score={score.order} max={MAX_SCORE.order}>
          {rejectedSteps.length === 0 ? (
            <li>
              Tidak ada langkah yang ditolak. <Mark isCorrect />
            </li>
          ) : (
            rejectedSteps.map((step) => (
              <li key={step.number}>
                Langkah {step.number}: {describeTriedStep(step)}. <Mark isCorrect={false} />
              </li>
            ))
          )}
        </Section>

        <Section title="Pengukuran" score={score.measurement} max={MAX_SCORE.measurement}>
          {measurements.map(({ component, correctTool }) => {
            const reading = readings.get(component);
            const isCorrect = reading?.tool === correctTool;
            return (
              <li key={component}>
                {COMPONENT_LABELS[component]}:{" "}
                {reading
                  ? `${formatMm(reading.valueMm, reading.tool)} dengan ${TOOLS[reading.tool].label.toLowerCase()}`
                  : "tidak diukur"}
                . {!isCorrect && `Pakai ${TOOLS[correctTool].label.toLowerCase()}. `}
                <Mark isCorrect={isCorrect} />
              </li>
            );
          })}
        </Section>

        <Section title="Ketepatan part" score={score.parts} max={MAX_SCORE.parts}>
          <li>
            Yang kamu ganti: {replaced.size > 0 ? listLabels([...replaced]) : "tidak ada"}.{" "}
            <Mark isCorrect={score.parts === MAX_SCORE.parts} />
          </li>
          {score.parts < MAX_SCORE.parts && <li>Yang harus diganti: {listLabels(partsToReplace)}.</li>}
        </Section>

        <p className="mt-4 text-muted">
          Ukuran dan urutan servis di kasus ini BELUM DIVERIFIKASI ke buku servis.
        </p>
        <Link href="/kasus" className="btn btn-primary mt-4">
          Kembali ke daftar kasus
        </Link>
      </Page>
    </>
  );
}

type SectionProps = { title: string; score: number; max: number; children: ReactNode };

function Section({ title, score, max, children }: SectionProps) {
  return (
    <section className="mt-4 border-t border-line pt-3">
      <h2 className="flex justify-between gap-4 text-xl">
        {title}
        <span>
          {score} / {max}
        </span>
      </h2>
      <ul className="mt-1 space-y-1">{children}</ul>
    </section>
  );
}

function Mark({ isCorrect }: { isCorrect: boolean }) {
  return (
    <strong className={isCorrect ? "text-correct" : "text-wrong"}>
      {isCorrect ? "Benar" : "Salah"}
    </strong>
  );
}
