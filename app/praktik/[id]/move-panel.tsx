import { COMPONENT_LABELS, COMPONENTS } from "@/lib/brake";
import { ComponentList } from "./component-list";
import { PanelLayout, type PanelProps } from "./panel";

type MovePanelProps = PanelProps & { direction: "REMOVE" | "INSTALL" };

export function MovePanel({ direction, state, selected, feedback, isSaving, onSelect, onSubmit }: MovePanelProps) {
  const label = COMPONENT_LABELS[selected];
  const isRemoving = direction === "REMOVE";
  const isDone = state.removed.has(selected) === isRemoving;

  return (
    <PanelLayout
      feedback={feedback}
      action={
        <button
          type="button"
          className="btn btn-primary w-full"
          disabled={isDone || isSaving}
          onClick={() => onSubmit({ type: direction, component: selected })}
        >
          {isDone
            ? `${label} sudah ${isRemoving ? "dilepas" : "terpasang"}`
            : `${isRemoving ? "Lepas" : "Pasang"} ${label.toLowerCase()}`}
        </button>
      }
    >
      <ComponentList
        components={COMPONENTS}
        statusOf={(component) => (state.removed.has(component) ? "dilepas" : "terpasang")}
        selected={selected}
        onSelect={onSelect}
      />
    </PanelLayout>
  );
}
