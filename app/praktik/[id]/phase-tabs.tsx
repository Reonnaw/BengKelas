export const PHASES = ["Bongkar", "Ukur", "Diagnosis", "Ganti", "Pasang"] as const;

export type Phase = (typeof PHASES)[number];

type PhaseTabsProps = { active: Phase; onChange: (phase: Phase) => void };

export function PhaseTabs({ active, onChange }: PhaseTabsProps) {
  return (
    <nav aria-label="Langkah servis" className="flex border-b border-line">
      {PHASES.map((phase) => (
        <button
          key={phase}
          type="button"
          aria-current={phase === active ? "step" : undefined}
          className={`min-h-12 flex-auto cursor-pointer px-1 font-semibold ${
            phase === active ? "bg-active" : ""
          }`}
          onClick={() => onChange(phase)}
        >
          {phase}
        </button>
      ))}
    </nav>
  );
}
