import type { Component } from "@/generated/prisma/enums";
import { COMPONENT_LABELS } from "@/lib/brake";

type ComponentListProps = {
  components: readonly Component[];
  statusOf: (component: Component) => string;
  selected: Component;
  onSelect: (component: Component) => void;
};

export function ComponentList({ components, statusOf, selected, onSelect }: ComponentListProps) {
  return (
    <fieldset>
      <legend className="sr-only">Pilih komponen</legend>
      <div className="grid grid-cols-2 gap-x-3">
        {components.map((component) => (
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
                {statusOf(component)}
              </span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
