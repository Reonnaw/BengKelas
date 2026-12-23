import type { ReactNode } from "react";
import { CheckIcon } from "@/components/icons";

type ChoiceProps = {
  type: "radio" | "checkbox";
  name: string;
  isChecked: boolean;
  onChange: () => void;
  children: ReactNode;
};

/** Sel pilihan. Garis luarnya digambar oleh `ChoiceGrid`. */
export function Choice({ type, name, isChecked, onChange, children }: ChoiceProps) {
  return (
    <label
      className={`relative flex min-h-13 cursor-pointer items-center gap-3 border-r border-b border-line px-3 py-1 leading-tight has-focus-visible:outline-3 has-focus-visible:-outline-offset-3 has-focus-visible:outline-ink ${
        isChecked ? "bg-active" : "hover:bg-panel"
      }`}
    >
      <input type={type} name={name} className="sr-only" checked={isChecked} onChange={onChange} />
      {type === "checkbox" && (
        <span className="flex size-6 shrink-0 items-center justify-center rounded-base border border-ink bg-white">
          {isChecked && <CheckIcon />}
        </span>
      )}
      {children}
    </label>
  );
}

type ChoiceGridProps = { legend: string; isLegendVisible?: boolean; columns?: 1 | 2; children: ReactNode };

export function ChoiceGrid({ legend, isLegendVisible = false, columns = 2, children }: ChoiceGridProps) {
  return (
    <fieldset>
      <legend className={isLegendVisible ? "pt-3 pb-2 font-semibold" : "sr-only"}>{legend}</legend>
      <div className={`grid border-t border-l border-line ${columns === 2 ? "grid-cols-2" : ""}`}>
        {children}
      </div>
    </fieldset>
  );
}
