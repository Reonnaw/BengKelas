import { useState } from "react";
import type { Component, Diagnosis } from "@/generated/prisma/enums";
import { COMPONENT_LABELS, formatMm } from "@/lib/brake";
import { DIAGNOSIS_LABELS } from "@/lib/practice";
import { Choice, ChoiceGrid } from "./choice";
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

  if (state.readings.size === 0) {
    return (
      <PanelLayout feedback={feedback} action={null}>
        <p>Belum ada hasil ukur. Ukur komponen sebelum memilih kerusakan.</p>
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
      <ChoiceGrid legend="Hasil ukur mana yang membuktikannya?" isLegendVisible columns={1}>
        {limits.map(({ component, limitMm }) => {
          const reading = state.readings.get(component);
          if (!reading) return null;
          return (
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
                  <span className="font-heading tabular-nums">
                    {formatMm(reading.valueMm, reading.tool)}
                  </span>
                </span>
                <span className="block">minimal {formatMm(limitMm, "VERNIER_CALIPER")}</span>
              </span>
            </Choice>
          );
        })}
      </ChoiceGrid>
      <p className="mt-2 text-muted">Diagnosis tidak bisa diubah setelah dikirim.</p>
    </PanelLayout>
  );
}
