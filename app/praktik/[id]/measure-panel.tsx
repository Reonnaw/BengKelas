import { useState } from "react";
import type { Component, Tool } from "@/generated/prisma/enums";
import { COMPONENT_LABELS, formatMm, TOOLS } from "@/lib/brake";
import { ComponentList } from "./component-list";
import { PanelLayout, type PanelProps } from "./panel";

export type ServiceLimit = { component: Component; limitMm: number };

type MeasurePanelProps = PanelProps & { limits: ServiceLimit[] };

const TOOL_OPTIONS = Object.keys(TOOLS) as Tool[];

export function MeasurePanel({ limits, state, selected, feedback, isSaving, onSelect, onSubmit }: MeasurePanelProps) {
  const [tool, setTool] = useState<Tool>("VERNIER_CALIPER");
  const label = COMPONENT_LABELS[selected];
  const isClosed = state.diagnosis !== null;
  const limit = limits.find(({ component }) => component === selected);

  function statusOf(component: Component) {
    const reading = state.readings.get(component);
    return reading ? formatMm(reading.valueMm, reading.tool) : "belum diukur";
  }

  return (
    <PanelLayout
      feedback={feedback}
      action={
        <button
          type="button"
          className="btn btn-primary w-full"
          disabled={!limit || isClosed || isSaving}
          onClick={() => onSubmit({ type: "MEASURE", component: selected, tool })}
        >
          {isClosed
            ? "Pengukuran sudah ditutup"
            : limit
              ? `Ukur ${label.toLowerCase()}`
              : `${label} tidak diukur di kasus ini`}
        </button>
      }
    >
      <ComponentList
        components={limits.map(({ component }) => component)}
        statusOf={statusOf}
        selected={selected}
        onSelect={onSelect}
      />
      <fieldset className="mt-2 flex flex-wrap gap-x-4">
        <legend className="sr-only">Pilih alat ukur</legend>
        {TOOL_OPTIONS.map((option) => (
          <label key={option} className="flex min-h-11 cursor-pointer items-center gap-2">
            <input
              type="radio"
              name="tool"
              className="size-5 accent-ink"
              checked={option === tool}
              onChange={() => setTool(option)}
            />
            {TOOLS[option].label}
          </label>
        ))}
      </fieldset>
      {limit && (
        <p>
          Tebal minimal:{" "}
          <strong className="font-heading">{formatMm(limit.limitMm, "VERNIER_CALIPER")}</strong>{" "}
          <span className="text-muted">(BELUM DIVERIFIKASI)</span>
        </p>
      )}
    </PanelLayout>
  );
}
