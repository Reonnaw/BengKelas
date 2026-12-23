import { useState } from "react";
import type { Component, Diagnosis } from "@/generated/prisma/enums";
import { COMPONENT_LABELS, formatMm } from "@/lib/brake";
import { DIAGNOSIS_LABELS } from "@/lib/practice";
import type { ServiceLimit } from "./measure-panel";
import { PanelLayout, type PanelProps } from "./panel";

type DiagnosePanelProps = PanelProps & { limits: ServiceLimit[] };

const DIAGNOSIS_OPTIONS = Object.keys(DIAGNOSIS_LABELS) as Diagnosis[];
const optionClass = "flex min-h-11 cursor-pointer items-center gap-2";

export function DiagnosePanel({ limits, state, feedback, isSaving, onSubmit }: DiagnosePanelProps) {
  const [diagnosis, setDiagnosis] = useState<Diagnosis | null>(null);
  const [evidence, setEvidence] = useState<Component[]>([]);

  if (state.diagnosis) {
    return (
      <PanelLayout feedback={feedback} action={null}>
        <p className="py-3">
          Diagnosismu: <strong>{DIAGNOSIS_LABELS[state.diagnosis]}</strong>. Lanjutkan perbaikan sesuai
          diagnosis ini.
        </p>
      </PanelLayout>
    );
  }

  if (state.readings.size === 0) {
    return (
      <PanelLayout feedback={feedback} action={null}>
        <p className="py-3">Belum ada hasil ukur. Ukur komponen sebelum memilih kerusakan.</p>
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
      <fieldset className="border-b border-line py-2">
        <legend className="sr-only">Kerusakan</legend>
        <p className="font-semibold">Apa kerusakannya?</p>
        <div className="grid grid-cols-2 gap-x-3">
          {DIAGNOSIS_OPTIONS.map((option) => (
            <label key={option} className={optionClass}>
              <input
                type="radio"
                name="diagnosis"
                className="size-5 shrink-0 accent-ink"
                checked={option === diagnosis}
                onChange={() => setDiagnosis(option)}
              />
              {DIAGNOSIS_LABELS[option]}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="py-2">
        <legend className="sr-only">Bukti</legend>
        <p className="font-semibold">Hasil ukur mana yang membuktikannya?</p>
        {limits.map(({ component, limitMm }) => {
          const reading = state.readings.get(component);
          if (!reading) return null;
          return (
            <label key={component} className={optionClass}>
              <input
                type="checkbox"
                className="size-5 shrink-0 accent-ink"
                checked={evidence.includes(component)}
                onChange={() => toggleEvidence(component)}
              />
              <span>
                {COMPONENT_LABELS[component]}{" "}
                <strong className="font-heading">{formatMm(reading.valueMm, reading.tool)}</strong>,
                minimal {formatMm(limitMm, "VERNIER_CALIPER")}
              </span>
            </label>
          );
        })}
      </fieldset>
      <p className="pb-2 text-muted">Diagnosis tidak bisa diubah setelah dikirim.</p>
    </PanelLayout>
  );
}
