import Link from "next/link";
import type { getClassSummary } from "@/lib/class-summary";
import { SCORE_LABELS } from "@/lib/scoring";

type ClassSummary = Awaited<ReturnType<typeof getClassSummary>>;

const VISIBLE_COUNT = 5;

export function MistakeRanking({ mistakes, students }: Pick<ClassSummary, "mistakes" | "students">) {
  const [worst, ...others] = mistakes;
  const hidden = others.splice(VISIBLE_COUNT - 1);

  return (
    <>
      <ul>
        <MistakeRow mistake={worst} students={students} isWorst />
        {others.map((mistake) => (
          <MistakeRow key={mistake.label} mistake={mistake} students={students} />
        ))}
      </ul>
      {hidden.length > 0 && (
        <details className="group/more">
          <summary className="link flex min-h-12 w-fit cursor-pointer list-none items-center [&::-webkit-details-marker]:hidden">
            <span className="group-open/more:hidden">Lihat {hidden.length} kesalahan lain</span>
            <span className="hidden group-open/more:inline">Tutup kesalahan lain</span>
          </summary>
          <ul>
            {hidden.map((mistake) => (
              <MistakeRow key={mistake.label} mistake={mistake} students={students} />
            ))}
          </ul>
        </details>
      )}
    </>
  );
}

type MistakeRowProps = Pick<ClassSummary, "students"> & {
  mistake: ClassSummary["mistakes"][number];
  isWorst?: boolean;
};

function MistakeRow({ mistake, students, isWorst = false }: MistakeRowProps) {
  return (
    <li className="border-b border-line">
      <details className="group">
        <summary className={`block cursor-pointer list-none hover:bg-panel [&::-webkit-details-marker]:hidden ${isWorst ? "bg-panel p-4 sm:p-6" : "-mx-3 px-3 py-4"}`}>
          <span
            className={`block font-heading font-semibold text-balance ${isWorst ? "text-3xl sm:text-4xl" : "text-xl"}`}
          >
            {mistake.label}
          </span>
          <StudentBoxes count={mistake.studentCount} total={students.length} isTall={isWorst} />
          <span className="flex flex-wrap items-baseline justify-between gap-x-4">
            <span>
              <strong className="tabular-nums">
                {mistake.studentCount} dari {students.length} siswa
              </strong>
              , {SCORE_LABELS[mistake.aspect].toLowerCase()}
            </span>
            <span className="link">
              <span className="group-open:hidden">Lihat siapa saja</span>
              <span className="hidden group-open:inline">Tutup daftar</span>
            </span>
          </span>
        </summary>
        <ul className={`grid gap-x-8 pb-5 sm:grid-cols-2 ${isWorst ? "bg-panel px-4 sm:px-6" : ""}`}>
          {students.map(({ id, name }) => {
            const attempts = mistake.attempts.filter(({ studentId }) => studentId === id);
            return (
              attempts.length > 0 && (
                <li key={id} className="pt-2">
                  {name}
                  <span className="flex flex-wrap gap-x-5">
                    {attempts.map((attempt) => (
                      <Link key={attempt.id} href={`/tinjau/${attempt.id}`} className="link inline-flex min-h-11 items-center">
                        {attempt.caseTitle}
                      </Link>
                    ))}
                  </span>
                </li>
              )
            );
          })}
        </ul>
      </details>
    </li>
  );
}

/** Satu kotak untuk satu siswa. Di kelas yang sangat besar, kotaknya menyatu jadi batang biasa. */
function StudentBoxes({ count, total, isTall }: { count: number; total: number; isTall: boolean }) {
  const box = `calc(100% / ${total})`;
  const filled = `max(${box} - 2px, ${box} * 0.75)`;
  return (
    <span
      aria-hidden="true"
      className={`my-2 block bg-line ${isTall ? "h-8" : "h-3"}`}
      style={{ maskImage: `repeating-linear-gradient(to right, #000 0 ${filled}, transparent 0 ${box})` }}
    >
      <span className={`block h-full ${isTall ? "bg-active" : "bg-ink"}`} style={{ width: `${(count / total) * 100}%` }} />
    </span>
  );
}
