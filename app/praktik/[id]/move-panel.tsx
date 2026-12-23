import type { Component } from "@/generated/prisma/enums";
import { COMPONENT_LABELS, COMPONENTS } from "@/lib/brake";
import { canFinish, listLabels } from "@/lib/practice";
import { ComponentList } from "./component-list";
import { PanelLayout, type PanelProps } from "./panel";

type MovePanelProps = PanelProps & { direction: "REMOVE" | "INSTALL" };

export function MovePanel({ direction, state, selected, feedback, isSaving, onSelect, onSubmit }: MovePanelProps) {
  const label = COMPONENT_LABELS[selected];
  const isRemoving = direction === "REMOVE";
  const statusOf = (component: Component) =>
    `${state.removed.has(component) ? "dilepas" : "terpasang"}${state.replaced.has(component) ? ", baru" : ""}`;
  const isDone = state.removed.has(selected) === isRemoving;

  if (!isRemoving && canFinish(state)) {
    return (
      <PanelLayout
        feedback={feedback}
        action={
          <button
            type="button"
            className="btn btn-primary w-full"
            disabled={isSaving}
            onClick={() => onSubmit({ type: "FINISH" })}
          >
            Selesai dan lihat skor
          </button>
        }
      >
        <p className="py-3">
          Semua komponen terpasang. Part yang diganti:{" "}
          {state.replaced.size > 0 ? listLabels([...state.replaced]) : "belum ada"}.
        </p>
      </PanelLayout>
    );
  }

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
        statusOf={statusOf}
        selected={selected}
        onSelect={onSelect}
      />
    </PanelLayout>
  );
}
