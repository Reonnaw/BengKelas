"use client";

import { useMemo, useState, useTransition } from "react";
import { BrakeView } from "@/components/brake/brake-view";
import type { Component } from "@/generated/prisma/enums";
import { COMPONENT_LABELS } from "@/lib/brake";
import { describeStep, replaySteps, type StepInput, type StepRecord } from "@/lib/practice";
import { submitStep } from "./actions";
import { ComponentList } from "./component-list";
import { type Phase, PhaseTabs } from "./phase-tabs";

type Feedback = { tone: "text-correct" | "text-wrong" | "text-muted"; text: string };

type WorkspaceProps = { attemptId: string; initialSteps: StepRecord[] };

export function Workspace({ attemptId, initialSteps }: WorkspaceProps) {
  const [steps, setSteps] = useState(initialSteps);
  const [selected, setSelected] = useState<Component>("PAD_PIN");
  const [phase, setPhase] = useState<Phase>("Bongkar");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isSaving, startSaving] = useTransition();
  const state = useMemo(() => replaySteps(steps), [steps]);

  function submit(input: StepInput) {
    startSaving(async () => {
      try {
        const result = await submitStep(attemptId, input);
        if (result.status !== "failed") setSteps(result.steps);
        setFeedback(toFeedback(result));
      } catch {
        setFeedback({
          tone: "text-wrong",
          text: "Langkah gagal disimpan. Periksa koneksi, lalu coba lagi.",
        });
      }
    });
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
      <div className="min-h-0 flex-1">
        <BrakeView selected={selected} removed={state.removed} onSelect={setSelected} />
      </div>
      <div className="flex max-h-[50%] flex-col border-t border-line lg:max-h-none lg:w-96 lg:border-t-0 lg:border-l">
        <PhaseTabs active={phase} onChange={setPhase} />
        <div className="min-h-0 overflow-y-auto px-4">
          <ComponentList state={state} selected={selected} onSelect={setSelected} />
        </div>
        <div className="px-4 py-2">
          <p role="status" className={`min-h-6 ${feedback?.tone ?? ""}`}>
            {feedback?.text}
          </p>
          <MoveButton
            phase={phase}
            component={selected}
            isRemoved={state.removed.has(selected)}
            isSaving={isSaving}
            onSubmit={submit}
          />
        </div>
      </div>
    </div>
  );
}

type MoveButtonProps = {
  phase: Phase;
  component: Component;
  isRemoved: boolean;
  isSaving: boolean;
  onSubmit: (input: StepInput) => void;
};

function MoveButton({ phase, component, isRemoved, isSaving, onSubmit }: MoveButtonProps) {
  const label = COMPONENT_LABELS[component];
  const isRemoving = phase === "Bongkar";
  const isDone = isRemoving === isRemoved;

  return (
    <button
      type="button"
      className="btn btn-primary mt-1 w-full"
      disabled={isDone || isSaving}
      onClick={() => onSubmit({ type: isRemoving ? "REMOVE" : "INSTALL", component })}
    >
      {isDone
        ? `${label} sudah ${isRemoving ? "dilepas" : "terpasang"}`
        : `${isRemoving ? "Lepas" : "Pasang"} ${label.toLowerCase()}`}
    </button>
  );
}

function toFeedback(result: Awaited<ReturnType<typeof submitStep>>): Feedback {
  switch (result.status) {
    case "accepted":
      return { tone: "text-correct", text: `Benar. ${describeStep(result.steps[result.steps.length - 1])}` };
    case "rejected":
      return { tone: "text-wrong", text: `Salah urutan. ${result.message}` };
    case "ignored":
      return { tone: "text-muted", text: result.message ?? "" };
    case "failed":
      return { tone: "text-wrong", text: result.message };
  }
}
