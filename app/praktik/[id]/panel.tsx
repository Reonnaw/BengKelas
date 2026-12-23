import type { ReactNode } from "react";
import type { Component } from "@/generated/prisma/enums";
import type { PracticeState, StepInput } from "@/lib/practice";

export type Feedback = { tone: "text-correct" | "text-wrong" | "text-ink"; text: string };

/** Data yang dibutuhkan setiap panel langkah servis. */
export type PanelProps = {
  state: PracticeState;
  selected: Component;
  feedback: Feedback | null;
  isSaving: boolean;
  onSelect: (component: Component) => void;
  onSubmit: (input: StepInput) => void;
};

type PanelLayoutProps = { feedback: Feedback | null; action: ReactNode; children: ReactNode };

export function PanelLayout({ feedback, action, children }: PanelLayoutProps) {
  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto px-4">{children}</div>
      <div className="px-4 py-2">
        <p role="status" className={`min-h-6 ${feedback?.tone ?? ""}`}>
          {feedback?.text}
        </p>
        <div className="mt-1">{action}</div>
      </div>
    </>
  );
}
