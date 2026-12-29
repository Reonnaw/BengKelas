import type { ReactNode } from "react";
import { CheckIcon, CrossIcon } from "@/components/icons";
import { ScoreScale } from "@/components/score-scale";
import { WearComparison } from "@/components/wear-comparison";
import Picture from "@/components/viewer/picture";
import type { Component } from "@/generated/prisma/enums";
import { type GradedAttempt, readScore } from "@/lib/attempts";
import { COMPONENT_LABELS, describeInspection, findVisiblePads, formatMm, TOOLS } from "@/lib/brake";
import { describeMisreading, describeRecordedStep, DIAGNOSIS_LABELS, listLabels, replaySteps } from "@/lib/practice";
import { describeFault, findProof, MAX_SCORE, type Score, SCORE_LABELS, totalScore } from "@/lib/scoring";

/** Skor dan rinciannya, dibaca siswa dan guru. `children` ditulis di samping angka skornya, di atas warna gelap. */
export function ScoreReport({ attempt, children }: { attempt: GradedAttempt; children: ReactNode }) {
  const score = readScore(attempt);
  const { correctDiagnosis, partsToReplace, measurements, motor } = attempt.case;
  const { diagnosis, evidence, readings, inspections, replaced } = replaySteps(attempt.steps);
  const rejectedSteps = attempt.steps.filter(({ accepted }) => !accepted);
  const proof = findProof(attempt.case);
  const isRepairWrong = diagnosis !== correctDiagnosis || score.parts < MAX_SCORE.parts;
  const missedProof = proof.filter((component) => !evidence.includes(component));

  function describeEvidence(component: Component) {
    const limit = measurements.find((measurement) => measurement.component === component)?.limitMm;
    return limit === undefined
      ? describeInspection(component, inspections.get(component) ?? false)
      : `${proof.includes(component) ? "di bawah" : "masih di atas"} batas ${formatMm(limit, "VERNIER_CALIPER")}`;
  }

  return (
    <>
      <div className="grid bg-ink text-white lg:grid-cols-[1fr_24rem]">
        <div className="flex flex-col justify-between gap-8 p-5 sm:p-8">
          <div className="grid gap-x-10 gap-y-4 sm:grid-cols-[auto_1fr] sm:items-center">
            <p className="font-heading text-xl font-semibold tabular-nums">
              <span className="text-8xl leading-none sm:text-9xl">{totalScore(score)}</span> dari 100
            </p>
            <div>{children}</div>
          </div>
          <ScoreScale score={score} />
        </div>
        <figure className="flex flex-col bg-panel p-4 text-ink">
          <div className="mx-auto h-64 w-full lg:h-auto lg:min-h-72 lg:flex-1">
            <Picture of="DISC_BRAKE" motor={motor} selected={partsToReplace} />
          </div>
          <figcaption className="mt-2">
            Yang kuning harus diganti: <strong>{listLabels(partsToReplace)}</strong>.
          </figcaption>
        </figure>
      </div>

      {isRepairWrong && (
        <WearComparison
          motor={motor}
          pads={findVisiblePads(measurements)}
          parts={partsToReplace.map((component) => ({ component, fault: describeFault(component, attempt.case) }))}
        />
      )}

      <div className="mt-8 gap-x-14 lg:columns-2">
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

      </div>
      <p className="mt-2 text-muted">Ukuran dan urutan servis di kasus ini BELUM DIVERIFIKASI ke buku servis.</p>
    </>
  );
}

type SectionProps = { aspect: keyof Score; score: Score; children: ReactNode };

function Section({ aspect, score, children }: SectionProps) {
  return (
    <section className="mb-7 break-inside-avoid border-t border-ink pt-3">
      <h2 className="flex items-baseline justify-between gap-4 text-2xl">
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
