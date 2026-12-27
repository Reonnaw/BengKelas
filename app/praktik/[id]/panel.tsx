import type { ReactNode } from "react";
import { CheckIcon, CrossIcon } from "@/components/icons";
import type { Component } from "@/generated/prisma/enums";
import type { PracticeState, StepInput } from "@/lib/practice";

export type Feedback = { kind: "correct" | "wrong" | "info"; text: string };

/** Data yang dibutuhkan setiap panel langkah servis. */
export type PanelProps = {
  state: PracticeState;
  selected: Component | null;
  feedback: Feedback | null;
  isSaving: boolean;
  onSelect: (component: Component) => void;
  onSubmit: (input: StepInput) => void;
};

type PanelLayoutProps = { feedback: Feedback | null; action: ReactNode; children: ReactNode };

export function PanelLayout({ feedback, action, children }: PanelLayoutProps) {
  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">{children}</div>
      <div className="border-t border-line px-4 py-3">
        <div role="status" className="min-h-6 leading-6">
          {feedback && <FeedbackText {...feedback} />}
        </div>
        <div className="mt-2">{action}</div>
      </div>
    </>
  );
}

const FEEDBACK_COLORS: Record<Feedback["kind"], string> = {
  correct: "text-correct",
  wrong: "text-wrong",
  info: "",
};

function FeedbackText({ kind, text }: Feedback) {
  return (
    <p className={`flex gap-2 font-semibold ${FEEDBACK_COLORS[kind]}`}>
      {kind === "correct" && <CheckIcon />}
      {kind === "wrong" && <CrossIcon />}
      {text}
    </p>
  );
}
