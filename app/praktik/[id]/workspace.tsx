"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { DiscBrakeCanvas } from "@/components/models/canvases";
import { ModelFrame } from "@/components/viewer/model-frame";
import type { Component, Motor } from "@/generated/prisma/enums";
import { COMPONENTS, INSPECTIONS, type VisiblePads } from "@/lib/brake";
import {
  describeStep,
  findLatestMeasurement,
  replaySteps,
  type StepInput,
  type StepRecord,
} from "@/lib/practice";
import { submitStep } from "./actions";
import { DiagnosePanel } from "./diagnose-panel";
import { MeasurePanel, type ServiceLimit } from "./measure-panel";
import { MovePanel } from "./move-panel";
import type { Feedback, PanelProps } from "./panel";
import { PartInfo } from "./part-info";
import { type Phase, PhaseTabs } from "./phase-tabs";
import { ReplacePanel } from "./replace-panel";
import { type OpenScale, ScalePanel } from "./scale-panel";

type WorkspaceProps = {
  attemptId: string;
  motor: Motor;
  initialSteps: StepRecord[];
  limits: ServiceLimit[];
  pads: VisiblePads;
};

export function Workspace({ attemptId, motor, initialSteps, limits, pads }: WorkspaceProps) {
  const router = useRouter();
  const [steps, setSteps] = useState(initialSteps);
  const [selected, setSelected] = useState<Component | null>(null);
  const [phase, setPhase] = useState<Phase>("Bongkar");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [scale, setScale] = useState<OpenScale | null>(null);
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
        if (result.status === "reading") {
          if (input.type === "MEASURE") setScale({ ...input, valueMm: result.valueMm });
          setFeedback(null);
          return;
        }
        if (result.status !== "failed") {
          setSteps(result.steps);
          setScale(null);
        }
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
    if (!component) return;
    setSelected(component);
    setScale(null);
  }

  function changePhase(next: Phase) {
    setPhase(next);
    setFeedback(null);
    setScale(null);
    const isChecked = selected && (selected in INSPECTIONS || limits.some(({ component }) => component === selected));
    if (next === "Ukur" && !isChecked) setSelected(null);
  }

  const panelProps = { state, selected, feedback, isSaving, onSelect: setSelected, onSubmit: submit };

  return (
    <div className="flex min-h-0 flex-1 flex-col landscape:flex-row">
      <div className="relative min-h-0 flex-1">
        <ModelFrame picture={{ of: "DISC_BRAKE", motor, selected, removed: state.removed, onSelect: selectPart }}>
          <DiscBrakeCanvas
            motor={motor}
            pads={pads}
            selected={selected}
            removed={state.removed}
            replaced={state.replaced}
            measurement={scale ? { ...scale, stepNumber: steps.length + 1 } : findLatestMeasurement(steps)}
            onSelect={selectPart}
          />
        </ModelFrame>
        {selected && <PartInfo component={selected} motor={motor} />}
      </div>
      <div className="flex h-[52%] flex-col border-t border-line landscape:h-auto landscape:w-80 landscape:border-t-0 landscape:border-l lg:landscape:w-96">
        <PhaseTabs active={phase} onChange={changePhase} />
        {scale ? (
          <ScalePanel
            scale={scale}
            feedback={feedback}
            isSaving={isSaving}
            onRead={(readMm) => submit({ type: "MEASURE", component: scale.component, tool: scale.tool, readMm })}
            onCancel={() => setScale(null)}
          />
        ) : (
          <PhasePanel phase={phase} limits={limits} {...panelProps} />
        )}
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

function toFeedback(result: Exclude<Awaited<ReturnType<typeof submitStep>>, { status: "reading" }>): Feedback {
  switch (result.status) {
    case "accepted": {
      const step = result.steps[result.steps.length - 1];
      // Hanya urutan yang dinilai langsung. Alat ukur dan bacaannya baru dinilai di halaman hasil.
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
