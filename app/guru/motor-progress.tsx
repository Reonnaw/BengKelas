import { MotorImage } from "@/components/motor-image";
import type { getClassSummary } from "@/lib/class-summary";
import { MOTORS } from "@/lib/guide";

type MotorProgressProps = Pick<Awaited<ReturnType<typeof getClassSummary>>, "students" | "cases" | "graded">;

/** Rata-rata kelas di tiap motor, dari skor terakhir siswa yang sudah selesai. */
export function MotorProgress({ students, cases, graded }: MotorProgressProps) {
  return (
    <ul className="mt-8 grid gap-x-10 gap-y-7 md:grid-cols-3">
      {cases.map(({ motor, title }) => {
        const totals = graded.filter((attempt) => attempt.motor === motor).map(({ total }) => total);
        const average = totals.length > 0 ? Math.round(totals.reduce((sum, total) => sum + total) / totals.length) : null;
        return (
          <li key={motor} className="grid grid-cols-[8rem_1fr] items-center gap-x-5 md:block">
            <MotorImage motorId={motor} sizes="(min-width: 48rem) 20rem, 8rem" className="w-full" />
            <div className="md:mt-4">
              <h2 className="text-xl leading-tight">{title}</h2>
              <p className="text-muted">{MOTORS[motor].label}</p>
              <p className="mt-2 flex items-baseline gap-2">
                <span className="font-heading text-4xl font-semibold tabular-nums sm:text-5xl">{average ?? "–"}</span>
                rata-rata kelas
              </p>
              <div aria-hidden="true" className="mt-1">
                <div className="h-3 bg-line">
                  <div className="h-full bg-ink" style={{ width: `${average ?? 0}%` }} />
                </div>
                <div className="score-edge mt-0.5 h-3" />
              </div>
              <p className="mt-1 tabular-nums">
                {totals.length} dari {students.length} siswa selesai
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
