import type { Component } from "@/generated/prisma/enums";
import { COMPONENT_LABELS } from "@/lib/brake";
import { canFinish, listLabels } from "@/lib/practice";
import { ComponentList } from "./component-list";
import { PanelLayout, type PanelProps } from "./panel";

type MovePanelProps = PanelProps & { direction: "REMOVE" | "INSTALL" };

export function MovePanel({ direction, state, selected, feedback, isSaving, onSelect, onSubmit }: MovePanelProps) {
  const isRemoving = direction === "REMOVE";
  const statusOf = (component: Component) =>
    `${state.removed.has(component) ? "dilepas" : "terpasang"}${state.replaced.has(component) ? ", baru" : ""}`;
  const isDone = selected !== null && state.removed.has(selected) === isRemoving;

  function buttonLabel() {
    if (!selected) return "Pilih komponen dulu";
    const label = COMPONENT_LABELS[selected];
    return isDone
      ? `${label} sudah ${isRemoving ? "dilepas" : "terpasang"}`
      : `${isRemoving ? "Lepas" : "Pasang"} ${label.toLowerCase()}`;
  }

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
        <p>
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
          disabled={!selected || isDone || isSaving}
          onClick={() => selected && onSubmit({ type: direction, component: selected })}
        >
          {buttonLabel()}
        </button>
      }
    >
      <ComponentList statusOf={statusOf} selected={selected} onSelect={onSelect} />
    </PanelLayout>
  );
}
