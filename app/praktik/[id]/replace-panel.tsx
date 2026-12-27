import { COMPONENT_LABELS } from "@/lib/brake";
import { ComponentList } from "./component-list";
import { PanelLayout, type PanelProps } from "./panel";

export function ReplacePanel({ state, selected, feedback, isSaving, onSelect, onSubmit }: PanelProps) {
  const isReplaced = selected !== null && state.replaced.has(selected);

  function buttonLabel() {
    if (!selected) return "Pilih komponen dulu";
    const label = COMPONENT_LABELS[selected];
    return isReplaced ? `${label} sudah diganti` : `Ganti ${label.toLowerCase()}`;
  }

  return (
    <PanelLayout
      feedback={feedback}
      action={
        <button
          type="button"
          className="btn btn-primary w-full"
          disabled={!selected || isReplaced || isSaving}
          onClick={() => selected && onSubmit({ type: "REPLACE", component: selected })}
        >
          {buttonLabel()}
        </button>
      }
    >
      <p className="mb-3">Ganti hanya part yang rusak. Penggantian tidak bisa dibatalkan.</p>
      <ComponentList
        statusOf={(component) => (state.replaced.has(component) ? "part baru" : "part lama")}
        selected={selected}
        onSelect={onSelect}
      />
    </PanelLayout>
  );
}
