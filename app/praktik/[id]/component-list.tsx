import type { Component } from "@/generated/prisma/enums";
import { COMPONENT_LABELS, COMPONENTS } from "@/lib/brake";
import { Choice, ChoiceGrid } from "./choice";

type ComponentListProps = {
  statusOf: (component: Component) => string;
  selected: Component;
  onSelect: (component: Component) => void;
};

export function ComponentList({ statusOf, selected, onSelect }: ComponentListProps) {
  return (
    <ChoiceGrid legend="Pilih komponen">
      {COMPONENTS.map((component) => (
        <Choice
          key={component}
          type="radio"
          name="component"
          isChecked={component === selected}
          onChange={() => onSelect(component)}
        >
          <span>
            <span className="block font-semibold">{COMPONENT_LABELS[component]}</span>
            <span className={component === selected ? "" : "text-muted"}>{statusOf(component)}</span>
          </span>
        </Choice>
      ))}
    </ChoiceGrid>
  );
}
