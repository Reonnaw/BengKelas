"use client";

import { useMemo, useState } from "react";
import { CrossIcon } from "@/components/icons";
import { DiscBrakeCanvas } from "@/components/models/canvases";
import { useCurrentInView } from "@/components/use-current-in-view";
import { ModelFrame } from "@/components/viewer/model-frame";
import type { Motor } from "@/generated/prisma/enums";
import type { VisiblePads } from "@/lib/brake";
import {
  describeRecordedStep,
  findLatestMeasurement,
  replaySteps,
  type StepRecord,
} from "@/lib/practice";

/** Memutar ulang pekerjaan siswa. Modelnya menunjukkan rem tepat setelah langkah yang dipilih. */
export function Replay({ steps, motor, pads }: { steps: StepRecord[]; motor: Motor; pads: VisiblePads }) {
  const [current, setCurrent] = useState(0);
  const listRef = useCurrentInView<HTMLOListElement>(current);
  const done = useMemo(() => steps.slice(0, current + 1), [steps, current]);
  const state = useMemo(() => replaySteps(done), [done]);
  const texts = useMemo(() => steps.map((_, i) => describeRecordedStep(steps, i)), [steps]);
  const selected = steps[current].component;

  return (
    <section
      aria-label="Langkah siswa"
      className="-mx-4 mt-6 border-y border-line sm:-mx-6 md:mx-0 md:grid md:h-[40rem] md:max-h-[calc(100dvh-1.5rem)] md:grid-cols-[1fr_20rem] md:border-x lg:grid-cols-[1fr_24rem]"
    >
      <div className="top-0 z-10 flex min-h-0 flex-col border-b border-line bg-white md:border-r md:border-b-0 max-md:[@media(min-height:40rem)]:sticky">
        <div className="h-[36dvh] min-h-60 md:h-auto md:min-h-0 md:flex-1">
          <ModelFrame picture={{ of: "DISC_BRAKE", motor, selected, removed: state.removed }}>
            <DiscBrakeCanvas
              motor={motor}
              pads={pads}
              selected={selected}
              removed={state.removed}
              replaced={state.replaced}
              measurement={findLatestMeasurement(done)}
            />
          </ModelFrame>
        </div>
        <div className="border-t border-line px-4 py-3">
          <div role="status" className="min-h-18">
            <p className="text-muted tabular-nums">
              Langkah {current + 1} dari {steps.length}
            </p>
            <StepText step={steps[current]} text={texts[current]} />
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              className="btn btn-secondary px-2"
              disabled={current === 0}
              onClick={() => setCurrent(current - 1)}
            >
              Langkah sebelumnya
            </button>
            <button
              type="button"
              className="btn btn-primary px-2"
              disabled={current === steps.length - 1}
              onClick={() => setCurrent(current + 1)}
            >
              Langkah berikutnya
            </button>
          </div>
        </div>
      </div>
      <ol ref={listRef} className="relative md:overflow-y-auto">
        {steps.map((step, i) => (
          <li key={step.number} className="border-b border-line last:border-b-0">
            <button
              type="button"
              aria-current={i === current ? "step" : undefined}
              className={`grid min-h-12 w-full cursor-pointer grid-cols-[1.75rem_1fr] items-start gap-2 px-4 py-3 text-left -outline-offset-3 ${
                i === current ? "bg-active" : "hover:bg-panel"
              }`}
              onClick={() => setCurrent(i)}
            >
              <span className="tabular-nums">{step.number}</span>
              <StepText step={step} text={texts[i]} isOnActive={i === current} />
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}

type StepTextProps = { step: StepRecord; text: string; isOnActive?: boolean };

function StepText({ step, text, isOnActive = false }: StepTextProps) {
  if (step.accepted) return <span className="block">{text}</span>;
  return (
    <span className={`flex gap-1.5 font-semibold ${isOnActive ? "" : "text-wrong"}`}>
      <CrossIcon />
      {text}
    </span>
  );
}
