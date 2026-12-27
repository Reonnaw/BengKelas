import type { Component } from "@/generated/prisma/enums";
import { COMPONENT_LABELS, COMPONENTS } from "@/lib/brake";
import { Choice, ChoiceGrid } from "@/components/choice";

/** Urutan `COMPONENTS` adalah urutan bongkarnya. Kalau ditampilkan apa adanya, jawabannya tinggal dibaca. */
const LISTED = [...COMPONENTS].sort((a, b) => COMPONENT_LABELS[a].localeCompare(COMPONENT_LABELS[b], "id"));

type ComponentListProps = {
  statusOf: (component: Component) => string;
  selected: Component | null;
  onSelect: (component: Component) => void;
};

export function ComponentList({ statusOf, selected, onSelect }: ComponentListProps) {
  return (
    <ChoiceGrid legend="Pilih komponen">
      {LISTED.map((component) => (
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
