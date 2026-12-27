import { useState } from "react";
import type { Component, Diagnosis } from "@/generated/prisma/enums";
import { COMPONENT_LABELS, describeInspection, formatMm } from "@/lib/brake";
import { DIAGNOSIS_LABELS, type PracticeState } from "@/lib/practice";
import { Choice, ChoiceGrid } from "@/components/choice";
import type { ServiceLimit } from "./measure-panel";
import { PanelLayout, type PanelProps } from "./panel";

type DiagnosePanelProps = PanelProps & { limits: ServiceLimit[] };

const DIAGNOSIS_OPTIONS = Object.keys(DIAGNOSIS_LABELS) as Diagnosis[];

export function DiagnosePanel({ limits, state, feedback, isSaving, onSubmit }: DiagnosePanelProps) {
  const [diagnosis, setDiagnosis] = useState<Diagnosis | null>(null);
  const [evidence, setEvidence] = useState<Component[]>([]);

  if (state.diagnosis) {
    return (
      <PanelLayout feedback={feedback} action={null}>
        <p>
          Diagnosismu: <strong>{DIAGNOSIS_LABELS[state.diagnosis]}</strong>. Lanjutkan perbaikan sesuai
          diagnosis ini.
        </p>
      </PanelLayout>
    );
  }

  const findings = listFindings(state, limits);
  if (findings.length === 0) {
    return (
      <PanelLayout feedback={feedback} action={null}>
        <p>Belum ada temuan. Ukur atau periksa komponen dulu sebelum memilih kerusakan.</p>
      </PanelLayout>
    );
  }

  function toggleEvidence(component: Component) {
    setEvidence((current) =>
      current.includes(component)
        ? current.filter((item) => item !== component)
        : [...current, component],
    );
  }

  return (
    <PanelLayout
      feedback={feedback}
      action={
        <button
          type="button"
          className="btn btn-primary w-full"
          disabled={!diagnosis || evidence.length === 0 || isSaving}
          onClick={() => diagnosis && onSubmit({ type: "DIAGNOSE", diagnosis, evidence })}
        >
          Kirim diagnosis
        </button>
      }
    >
      <ChoiceGrid legend="Apa kerusakannya?" isLegendVisible>
        {DIAGNOSIS_OPTIONS.map((option) => (
          <Choice
            key={option}
            type="radio"
            name="diagnosis"
            isChecked={option === diagnosis}
            onChange={() => setDiagnosis(option)}
          >
            <span className="font-semibold">{DIAGNOSIS_LABELS[option]}</span>
          </Choice>
        ))}
      </ChoiceGrid>
      <ChoiceGrid legend="Temuan mana yang membuktikannya?" isLegendVisible columns={1}>
        {findings.map(({ component, value, note }) => (
          <Choice
            key={component}
            type="checkbox"
            name="evidence"
            isChecked={evidence.includes(component)}
            onChange={() => toggleEvidence(component)}
          >
            <span>
              <span className="font-semibold">
                {COMPONENT_LABELS[component]}{" "}
                {value && <span className="font-heading tabular-nums">{value}</span>}
              </span>
              <span className="block">{note}</span>
            </span>
          </Choice>
        ))}
      </ChoiceGrid>
      <p className="mt-2 text-muted">Diagnosis tidak bisa diubah setelah dikirim.</p>
    </PanelLayout>
  );
}

/** Semua hasil ukur dan hasil periksa yang bisa dipilih sebagai bukti. */
function listFindings({ readings, inspections }: PracticeState, limits: ServiceLimit[]) {
  const measured = limits.flatMap(({ component, limitMm }) => {
    const reading = readings.get(component);
    if (!reading) return [];
    const value = formatMm(reading.readMm, reading.tool);
    return [{ component, value, note: `minimal ${formatMm(limitMm, "VERNIER_CALIPER")}` }];
  });
  const inspected = [...inspections].map(([component, isFaulty]) => ({
    component,
    value: null,
    note: describeInspection(component, isFaulty),
  }));
  return [...measured, ...inspected];
}
