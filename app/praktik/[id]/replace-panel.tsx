import { COMPONENT_LABELS, COMPONENTS } from "@/lib/brake";
import { ComponentList } from "./component-list";
import { PanelLayout, type PanelProps } from "./panel";

export function ReplacePanel({ state, selected, feedback, isSaving, onSelect, onSubmit }: PanelProps) {
  const label = COMPONENT_LABELS[selected];
  const isReplaced = state.replaced.has(selected);

  return (
    <PanelLayout
      feedback={feedback}
      action={
        <button
          type="button"
          className="btn btn-primary w-full"
          disabled={isReplaced || isSaving}
          onClick={() => onSubmit({ type: "REPLACE", component: selected })}
        >
          {isReplaced ? `${label} sudah diganti` : `Ganti ${label.toLowerCase()}`}
        </button>
      }
    >
      <p className="py-2">Ganti hanya part yang rusak. Part yang sudah diganti tidak bisa dibatalkan.</p>
      <ComponentList
        components={COMPONENTS}
        statusOf={(component) => (state.replaced.has(component) ? "part baru" : "part lama")}
        selected={selected}
        onSelect={onSelect}
      />
    </PanelLayout>
  );
}
