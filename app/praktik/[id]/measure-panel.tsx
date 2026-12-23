import { useState } from "react";
import type { Component, Tool } from "@/generated/prisma/enums";
import { COMPONENT_LABELS, formatMm, TOOLS } from "@/lib/brake";
import { Choice, ChoiceGrid } from "./choice";
import { PanelLayout, type PanelProps } from "./panel";

export type ServiceLimit = { component: Component; limitMm: number };

type MeasurePanelProps = PanelProps & { limits: ServiceLimit[] };

const TOOL_OPTIONS = Object.keys(TOOLS) as Tool[];

export function MeasurePanel({ limits, state, selected, feedback, isSaving, onSelect, onSubmit }: MeasurePanelProps) {
  const [tool, setTool] = useState<Tool>("VERNIER_CALIPER");
  const label = COMPONENT_LABELS[selected];
  const isClosed = state.diagnosis !== null;
  const isMeasurable = limits.some(({ component }) => component === selected);

  return (
    <PanelLayout
      feedback={feedback}
      action={
        <button
          type="button"
          className="btn btn-primary w-full"
          disabled={!isMeasurable || isClosed || isSaving}
          onClick={() => onSubmit({ type: "MEASURE", component: selected, tool })}
        >
          {isClosed
            ? "Pengukuran sudah ditutup"
            : isMeasurable
              ? `Ukur ${label.toLowerCase()}`
              : `${label} tidak diukur di kasus ini`}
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
      <p className="mt-2 text-muted">Batas minimal BELUM DIVERIFIKASI ke buku servis.</p>
    </PanelLayout>
  );
}

type MeasureRowProps = {
  label: string;
  limitMm: number;
  reading: { tool: Tool; valueMm: number } | undefined;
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
          {formatMm(reading.valueMm, reading.tool)}
        </span>
      ) : (
        <span className={isSelected ? "" : "text-muted"}>belum diukur</span>
      )}
    </span>
  );
}
