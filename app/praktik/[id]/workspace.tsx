"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { DiscBrakeCanvas } from "@/components/models/canvases";
import { ModelFrame } from "@/components/viewer/model-frame";
import type { Component, Motor } from "@/generated/prisma/enums";
import { COMPONENTS, INSPECTIONS } from "@/lib/brake";
import { describeStep, replaySteps, type StepInput, type StepRecord } from "@/lib/practice";
import { submitStep } from "./actions";
import { DiagnosePanel } from "./diagnose-panel";
import { MeasurePanel, type ServiceLimit } from "./measure-panel";
import { MovePanel } from "./move-panel";
import type { Feedback, PanelProps } from "./panel";
import { PartInfo } from "./part-info";
import { type Phase, PhaseTabs } from "./phase-tabs";
import { ReplacePanel } from "./replace-panel";

type WorkspaceProps = {
  attemptId: string;
  motor: Motor;
  initialSteps: StepRecord[];
  limits: ServiceLimit[];
};

export function Workspace({ attemptId, motor, initialSteps, limits }: WorkspaceProps) {
  const router = useRouter();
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
        if (input.type === "FINISH" && result.status === "accepted") {
          router.replace(`/hasil/${attemptId}`);
          return;
        }
        if (result.status !== "failed") setSteps(result.steps);
        setFeedback(toFeedback(result));
      } catch {
        setFeedback({
          kind: "wrong",
          text: "Langkah gagal disimpan. Periksa koneksi, lalu coba lagi.",
        });
      }
    });
  }

  function selectPart(part: string) {
    const component = COMPONENTS.find((other) => other === part);
    if (component) setSelected(component);
  }

  function changePhase(next: Phase) {
    setPhase(next);
    setFeedback(null);
    const isChecked = selected in INSPECTIONS || limits.some(({ component }) => component === selected);
    if (next === "Ukur" && !isChecked && limits.length > 0) setSelected(limits[0].component);
  }

  const panelProps = { state, selected, feedback, isSaving, onSelect: setSelected, onSubmit: submit };

  return (
    <div className="flex min-h-0 flex-1 flex-col landscape:flex-row">
      <div className="relative min-h-0 flex-1">
        <ModelFrame>
          <DiscBrakeCanvas
            selected={selected}
            removed={state.removed}
            replaced={state.replaced}
            measurement={findLatestMeasurement(steps)}
            onSelect={selectPart}
          />
        </ModelFrame>
        <PartInfo component={selected} motor={motor} />
      </div>
      <div className="flex h-[52%] flex-col border-t border-line landscape:h-auto landscape:w-80 landscape:border-t-0 landscape:border-l lg:landscape:w-96">
        <PhaseTabs active={phase} onChange={changePhase} />
        <PhasePanel phase={phase} limits={limits} {...panelProps} />
      </div>
    </div>
  );
}

function PhasePanel({ phase, limits, ...props }: PanelProps & { phase: Phase; limits: ServiceLimit[] }) {
  switch (phase) {
    case "Bongkar":
      return <MovePanel direction="REMOVE" {...props} />;
    case "Ukur":
      return <MeasurePanel limits={limits} {...props} />;
    case "Diagnosis":
      return <DiagnosePanel limits={limits} {...props} />;
    case "Ganti":
      return <ReplacePanel {...props} />;
    case "Pasang":
      return <MovePanel direction="INSTALL" {...props} />;
  }
}

/** Alat ukur hanya terlihat jika mengukur adalah langkah terakhir. */
function findLatestMeasurement(steps: StepRecord[]) {
  const last = steps.at(-1);
  if (last?.type !== "MEASURE" || !last.accepted || !last.component || !last.tool) return null;
  return { component: last.component, tool: last.tool, stepNumber: last.number };
}

function toFeedback(result: Awaited<ReturnType<typeof submitStep>>): Feedback {
  switch (result.status) {
    case "accepted": {
      const step = result.steps[result.steps.length - 1];
      // Hanya urutan yang dinilai langsung. Pilihan alat baru dinilai di halaman hasil.
      const isMove = step.type === "REMOVE" || step.type === "INSTALL";
      return isMove
        ? { kind: "correct", text: `Benar. ${describeStep(step)}` }
        : { kind: "info", text: describeStep(step) };
    }
    case "rejected":
      return { kind: "wrong", text: `Salah urutan. ${result.message}` };
    case "ignored":
      return { kind: "info", text: result.message ?? "" };
    case "failed":
      return { kind: "wrong", text: result.message };
  }
}
