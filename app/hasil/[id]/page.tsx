import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { type ReactNode, Suspense } from "react";
import { CheckIcon, CrossIcon } from "@/components/icons";
import { Loading } from "@/components/loading";
import { Page } from "@/components/page";
import { SiteHeader } from "@/components/site-header";
import type { Component } from "@/generated/prisma/enums";
import { getFinishedAttempt, readScore } from "@/lib/attempts";
import { COMPONENT_LABELS, describeInspection, formatMm, TOOLS } from "@/lib/brake";
import { describeTriedStep, DIAGNOSIS_LABELS, listLabels, replaySteps } from "@/lib/practice";
import { findProof, MAX_SCORE, type Score, SCORE_LABELS, totalScore } from "@/lib/scoring";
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

  const score = readScore(attempt);
  const { correctDiagnosis, partsToReplace, measurements } = attempt.case;
  const { diagnosis, evidence, readings, inspections, replaced } = replaySteps(attempt.steps);
  const rejectedSteps = attempt.steps.filter(({ accepted }) => !accepted);
  const proof = findProof(attempt.case);
  const missedProof = proof.filter((component) => !evidence.includes(component));

  function describeEvidence(component: Component) {
    const limit = measurements.find((measurement) => measurement.component === component)?.limitMm;
    return limit === undefined
      ? describeInspection(component, inspections.get(component) ?? false)
      : `${proof.includes(component) ? "di bawah" : "masih di atas"} batas ${formatMm(limit, "VERNIER_CALIPER")}`;
  }

  return (
    <Page title={attempt.case.title}>
      <div className="mt-6 grid gap-x-16 gap-y-8 border-t border-line pt-6 lg:grid-cols-[18rem_1fr]">
        <div className="lg:sticky lg:top-6 lg:self-start">
          <p className="font-heading text-xl font-semibold tabular-nums">
            <span className="text-7xl leading-none">{totalScore(score)}</span> dari 100
          </p>
          <p className="mt-3">
            {diagnosis === correctDiagnosis
              ? `Diagnosismu tepat: ${DIAGNOSIS_LABELS[correctDiagnosis].toLowerCase()}.`
              : `Diagnosismu belum tepat. Penyebabnya ${DIAGNOSIS_LABELS[correctDiagnosis].toLowerCase()}.`}
          </p>
          <Link href="/kasus" className="btn btn-primary mt-5 w-full sm:w-auto">
            Kembali ke daftar kasus
          </Link>
        </div>

        <div>
          <Section aspect="diagnosis" score={score}>
            <Finding isCorrect={diagnosis === correctDiagnosis}>
              Kamu memilih {diagnosis ? DIAGNOSIS_LABELS[diagnosis].toLowerCase() : "tidak ada"}.
            </Finding>
            {evidence.map((component) => (
              <Finding key={component} isCorrect={proof.includes(component)}>
                Bukti {listLabels([component])}: {describeEvidence(component)}.
              </Finding>
            ))}
            {missedProof.length > 0 && (
              <Finding isCorrect={false}>Bukti yang terlewat: {listLabels(missedProof)}.</Finding>
            )}
          </Section>

          <Section aspect="order" score={score}>
            {rejectedSteps.length === 0 ? (
              <Finding isCorrect>Tidak ada langkah yang ditolak.</Finding>
            ) : (
              rejectedSteps.map((step) => (
                <Finding key={step.number} isCorrect={false}>
                  Langkah {step.number}: {describeTriedStep(step)}.
                </Finding>
              ))
            )}
          </Section>

          <Section aspect="measurement" score={score}>
            {measurements.map(({ component, correctTool }) => {
              const reading = readings.get(component);
              const isCorrect = reading?.tool === correctTool;
              return (
                <Finding key={component} isCorrect={isCorrect}>
                  {COMPONENT_LABELS[component]}:{" "}
                  {reading
                    ? `${formatMm(reading.valueMm, reading.tool)} dengan ${TOOLS[reading.tool].label.toLowerCase()}`
                    : "tidak diukur"}
                  .{!isCorrect && ` Pakai ${TOOLS[correctTool].label.toLowerCase()}.`}
                </Finding>
              );
            })}
          </Section>

          <Section aspect="parts" score={score}>
            <Finding isCorrect={score.parts === MAX_SCORE.parts}>
              Kamu mengganti {replaced.size > 0 ? listLabels([...replaced]) : "tidak ada part"}.
              {score.parts < MAX_SCORE.parts && ` Yang harus diganti: ${listLabels(partsToReplace)}.`}
            </Finding>
          </Section>

          <p className="mt-4 text-muted">
            Ukuran dan urutan servis di kasus ini BELUM DIVERIFIKASI ke buku servis.
          </p>
        </div>
      </div>
    </Page>
  );
}

type SectionProps = { aspect: keyof Score; score: Score; children: ReactNode };

function Section({ aspect, score, children }: SectionProps) {
  return (
    <section className="border-b border-line pb-5 not-first:pt-5">
      <h2 className="flex items-baseline justify-between gap-4 text-xl">
        {SCORE_LABELS[aspect]}
        <span className="text-2xl tabular-nums">
          {score[aspect]} <span className="text-base text-muted">/ {MAX_SCORE[aspect]}</span>
        </span>
      </h2>
      <ul className="mt-2 space-y-2">{children}</ul>
    </section>
  );
}

function Finding({ isCorrect, children }: { isCorrect: boolean; children: ReactNode }) {
  return (
    <li className="grid grid-cols-[5.5rem_1fr] gap-3">
      <strong className={`flex items-start gap-1 ${isCorrect ? "text-correct" : "text-wrong"}`}>
        {isCorrect ? <CheckIcon /> : <CrossIcon />}
        {isCorrect ? "Benar" : "Salah"}
      </strong>
      <span>{children}</span>
    </li>
  );
}
