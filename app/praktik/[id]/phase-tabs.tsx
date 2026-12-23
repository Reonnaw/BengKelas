export const PHASES = ["Bongkar", "Ukur", "Diagnosis", "Ganti", "Pasang"] as const;

export type Phase = (typeof PHASES)[number];

type PhaseTabsProps = { active: Phase; onChange: (phase: Phase) => void };

export function PhaseTabs({ active, onChange }: PhaseTabsProps) {
  return (
    <nav aria-label="Langkah servis" className="flex shrink-0 border-b border-line">
      {PHASES.map((phase) => (
        <button
          key={phase}
          type="button"
          aria-current={phase === active ? "step" : undefined}
          className={`min-h-12 flex-auto cursor-pointer border-b-4 px-1 pt-1 font-semibold -outline-offset-3 ${
            phase === active
              ? "border-active"
              : "border-transparent text-muted hover:border-line hover:text-ink"
          }`}
          onClick={() => onChange(phase)}
        >
          {phase}
        </button>
      ))}
    </nav>
  );
}
