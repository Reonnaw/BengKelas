import { MAX_SCORE, type Score, SCORE_LABELS } from "@/lib/scoring";

const ASPECTS = Object.keys(SCORE_LABELS) as (keyof Score)[];

/** Skala 0 sampai 100 yang dibagi menurut bobot tiap aspek. Angkanya ditulis lagi di rincian skor. */
export function ScoreScale({ score }: { score: Score }) {
  return (
    <div aria-hidden="true">
      <div className="flex">
        {ASPECTS.map((aspect) => (
          <div key={aspect} style={{ width: `${MAX_SCORE[aspect]}%` }}>
            <span className="mb-1.5 block text-sm leading-tight max-sm:hidden">{SCORE_LABELS[aspect]}</span>
            <div className="h-9 border-r-2 border-ink bg-muted">
              <div className="h-full bg-active" style={{ width: `${(score[aspect] / MAX_SCORE[aspect]) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
      <div className="score-edge mt-1 h-3" />
    </div>
  );
}
