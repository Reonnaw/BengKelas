import Link from "next/link";
import { ScoreBar } from "@/components/score-bar";
import type { AttemptSummary } from "@/lib/attempts";

type ScoreHistoryProps = {
  attempts: readonly AttemptSummary[];
  path: "/hasil" | "/tinjau";
  /** Percobaan yang sedang dibuka. */
  currentId?: string;
};

/** Skor tiap percobaan dari yang pertama. Baru tampil kalau ada yang bisa dibandingkan. */
export function ScoreHistory({ attempts, path, currentId }: ScoreHistoryProps) {
  if (attempts.length < 2) return null;

  return (
    <nav aria-label="Skor tiap percobaan" className="mt-5">
      <ol className="flex flex-wrap pt-px pl-px">
        {attempts.map(({ id, total }, i) => (
          <li key={id} className="-mt-px -ml-px border border-line">
            <Link
              href={`${path}/${id}`}
              aria-current={id === currentId ? "page" : undefined}
              className={`block h-full min-w-28 px-2.5 pt-1.5 pb-3 whitespace-nowrap tabular-nums -outline-offset-3 ${
                id === currentId ? "bg-active" : "bg-white hover:bg-panel"
              }`}
            >
              <span className="block">Percobaan {i + 1}</span>
              {total === null ? "belum selesai" : <ScoreBar value={total} />}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
