import type { Component } from "@/generated/prisma/enums";
import { COMPONENT_LABELS, COMPONENTS } from "@/lib/brake";

type ComponentListProps = {
  selected: Component;
  onSelect: (component: Component) => void;
};

export function ComponentList({ selected, onSelect }: ComponentListProps) {
  return (
    <fieldset>
      <legend className="font-heading text-lg font-semibold">Komponen</legend>
      {COMPONENTS.map((component) => (
        <label
          key={component}
          className={`flex min-h-11 cursor-pointer items-center gap-3 border-b border-line px-2 ${
            component === selected ? "bg-active font-semibold" : ""
          }`}
        >
          <input
            type="radio"
            name="component"
            className="size-5 accent-ink"
            checked={component === selected}
            onChange={() => onSelect(component)}
          />
          {COMPONENT_LABELS[component]}
        </label>
      ))}
    </fieldset>
  );
}
