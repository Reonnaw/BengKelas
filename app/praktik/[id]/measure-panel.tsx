import { useState } from "react";
import type { Component, Tool } from "@/generated/prisma/enums";
import { COMPONENT_LABELS, describeInspection, formatMm, INSPECTIONS, TOOLS } from "@/lib/brake";
import type { Reading } from "@/lib/practice";
import { Choice, ChoiceGrid } from "@/components/choice";
import { PanelLayout, type PanelProps } from "./panel";

export type ServiceLimit = { component: Component; limitMm: number };

type MeasurePanelProps = PanelProps & { limits: ServiceLimit[] };

const TOOL_OPTIONS = Object.keys(TOOLS) as Tool[];
const INSPECTED = Object.keys(INSPECTIONS) as Component[];

export function MeasurePanel({ limits, state, selected, feedback, isSaving, onSelect, onSubmit }: MeasurePanelProps) {
  const [tool, setTool] = useState<Tool | null>(null);
  const isClosed = state.diagnosis !== null;
  const isInspected = selected !== null && INSPECTED.includes(selected);
  const isMeasured = limits.some(({ component }) => component === selected);

  function buttonLabel() {
    if (isClosed) return "Pemeriksaan sudah ditutup";
    if (!selected) return "Pilih komponen dulu";
    const label = COMPONENT_LABELS[selected];
    if (isInspected) return `Periksa ${label.toLowerCase()}`;
    if (!isMeasured) return `${label} tidak diukur di kasus ini`;
    return tool ? `Ukur ${label.toLowerCase()}` : "Pilih alat ukur dulu";
  }

  function submit() {
    if (!selected) return;
    if (isInspected) onSubmit({ type: "INSPECT", component: selected });
    else if (tool) onSubmit({ type: "MEASURE", component: selected, tool, readMm: null });
  }

  return (
    <PanelLayout
      feedback={feedback}
      action={
        <button
          type="button"
          className="btn btn-primary w-full"
          disabled={!(isInspected || (isMeasured && tool)) || isClosed || isSaving}
          onClick={submit}
        >
          {buttonLabel()}
        </button>
      }
    >
      <ChoiceGrid legend="Pilih alat ukur">
        {TOOL_OPTIONS.map((option) => (
          <Choice
            key={option}
            type="radio"
            name="tool"
            isChecked={option === tool}
            onChange={() => setTool(option)}
          >
            <span className="font-semibold">{TOOLS[option].label}</span>
          </Choice>
        ))}
      </ChoiceGrid>
      <div className="mt-3">
        <ChoiceGrid legend="Pilih komponen yang diukur" columns={1}>
          {limits.map(({ component, limitMm }) => (
            <Choice
              key={component}
              type="radio"
              name="component"
              isChecked={component === selected}
              onChange={() => onSelect(component)}
            >
              <MeasureRow
                label={COMPONENT_LABELS[component]}
                limitMm={limitMm}
                reading={state.readings.get(component)}
                isSelected={component === selected}
              />
            </Choice>
          ))}
        </ChoiceGrid>
      </div>
      <ChoiceGrid legend="Periksa dengan tangan" isLegendVisible columns={1}>
        {INSPECTED.map((component) => {
          const isFaulty = state.inspections.get(component);
          return (
            <Choice
              key={component}
              type="radio"
              name="component"
              isChecked={component === selected}
              onChange={() => onSelect(component)}
            >
              <span>
                <span className="block font-semibold">{COMPONENT_LABELS[component]}</span>
                <span className={isFaulty === undefined && component !== selected ? "text-muted" : ""}>
                  {isFaulty === undefined ? "belum diperiksa" : describeInspection(component, isFaulty)}
                </span>
              </span>
            </Choice>
          );
        })}
      </ChoiceGrid>
      <p className="mt-2 text-muted">Batas minimal BELUM DIVERIFIKASI ke buku servis.</p>
    </PanelLayout>
  );
}

type MeasureRowProps = {
  label: string;
  limitMm: number;
  reading: Reading | undefined;
  isSelected: boolean;
};

function MeasureRow({ label, limitMm, reading, isSelected }: MeasureRowProps) {
  return (
    <span className="flex flex-1 items-center justify-between gap-3">
      <span>
        <span className="block font-semibold">{label}</span>
        <span className={isSelected ? "" : "text-muted"}>
          minimal {formatMm(limitMm, "VERNIER_CALIPER")}
        </span>
      </span>
      {reading ? (
        <span className="font-heading text-2xl font-semibold tabular-nums">
          {formatMm(reading.readMm, reading.tool)}
        </span>
      ) : (
        <span className={isSelected ? "" : "text-muted"}>belum diukur</span>
      )}
    </span>
  );
}
