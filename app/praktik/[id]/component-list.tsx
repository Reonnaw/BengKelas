import type { Component } from "@/generated/prisma/enums";
import { COMPONENT_LABELS, COMPONENTS } from "@/lib/brake";
import type { PracticeState } from "@/lib/practice";

type ComponentListProps = {
  state: PracticeState;
  selected: Component;
  onSelect: (component: Component) => void;
};

export function ComponentList({ state, selected, onSelect }: ComponentListProps) {
  return (
    <fieldset>
      <legend className="sr-only">Pilih komponen</legend>
      <div className="grid grid-cols-2 gap-x-3">
        {COMPONENTS.map((component) => (
          <label
            key={component}
            className={`flex min-h-13 cursor-pointer items-center gap-2 border-b border-line px-2 leading-tight ${
              component === selected ? "bg-active" : ""
            }`}
          >
            <input
              type="radio"
              name="component"
              className="size-5 shrink-0 accent-ink"
              checked={component === selected}
              onChange={() => onSelect(component)}
            />
            <span>
              <span className="block font-semibold">{COMPONENT_LABELS[component]}</span>
              <span className={component === selected ? "" : "text-muted"}>
                {state.removed.has(component) ? "dilepas" : "terpasang"}
              </span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
