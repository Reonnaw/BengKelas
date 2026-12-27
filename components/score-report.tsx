import type { ReactNode } from "react";
import { CheckIcon, CrossIcon } from "@/components/icons";
import type { Component } from "@/generated/prisma/enums";
import { type GradedAttempt, readScore } from "@/lib/attempts";
import { COMPONENT_LABELS, describeInspection, formatMm, TOOLS } from "@/lib/brake";
import { describeMisreading, describeRecordedStep, DIAGNOSIS_LABELS, listLabels, replaySteps } from "@/lib/practice";
import { findProof, MAX_SCORE, type Score, SCORE_LABELS, totalScore } from "@/lib/scoring";

/** Skor dan rinciannya, dibaca siswa dan guru. `children` ditulis di bawah angka skornya. */
export function ScoreReport({ attempt, children }: { attempt: GradedAttempt; children: ReactNode }) {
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
    <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[18rem_1fr]">
      <div className="lg:sticky lg:top-6 lg:self-start">
        <p className="font-heading text-xl font-semibold tabular-nums">
          <span className="text-7xl leading-none">{totalScore(score)}</span> dari 100
        </p>
        {children}
      </div>

      <div>
        <Section aspect="diagnosis" score={score}>
          <Finding isCorrect={diagnosis === correctDiagnosis}>
            Kerusakan yang dipilih: {diagnosis ? DIAGNOSIS_LABELS[diagnosis].toLowerCase() : "tidak ada"}.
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
                Langkah {step.number}: {describeRecordedStep(attempt.steps, attempt.steps.indexOf(step))}
              </Finding>
            ))
          )}
        </Section>

        <Section aspect="measurement" score={score}>
          {measurements.map(({ component, correctTool }) => {
            const reading = readings.get(component);
            const isToolCorrect = reading?.tool === correctTool;
            const misreading = reading ? describeMisreading(reading) : "";
            return (
              <Finding key={component} isCorrect={isToolCorrect && !misreading}>
                {COMPONENT_LABELS[component]}:{" "}
                {reading
                  ? `${formatMm(reading.readMm, reading.tool)} dengan ${TOOLS[reading.tool].label.toLowerCase()}`
                  : "tidak diukur"}
                . {misreading}
                {!isToolCorrect && ` Pakai ${TOOLS[correctTool].label.toLowerCase()}.`}
              </Finding>
            );
          })}
        </Section>

        <Section aspect="parts" score={score}>
          <Finding isCorrect={score.parts === MAX_SCORE.parts}>
            Part yang diganti: {replaced.size > 0 ? listLabels([...replaced]) : "tidak ada"}.
            {score.parts < MAX_SCORE.parts && ` Yang harus diganti: ${listLabels(partsToReplace)}.`}
          </Finding>
        </Section>

        <p className="mt-4 text-muted">
          Ukuran dan urutan servis di kasus ini BELUM DIVERIFIKASI ke buku servis.
        </p>
      </div>
    </div>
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
