import type { getClassSummary } from "@/lib/class-summary";
import { MOTORS } from "@/lib/guide";

type ScoreTableProps = Pick<
  Awaited<ReturnType<typeof getClassSummary>>,
  "students" | "cases" | "graded" | "unfinished"
>;

export function ScoreTable({ students, cases, graded, unfinished }: ScoreTableProps) {
  function averageOf(caseId: string) {
    const totals = graded.filter((attempt) => attempt.caseId === caseId).map(({ total }) => total);
    return totals.length > 0 ? Math.round(totals.reduce((sum, total) => sum + total) / totals.length) : null;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full tabular-nums">
        <thead>
          <tr className="border-b border-ink text-left align-bottom">
            <th scope="col" className="py-2 pr-3 font-semibold">
              Siswa
            </th>
            {cases.map(({ id, title, motor }) => (
              <th key={id} scope="col" className="w-20 py-2 pl-3 leading-tight font-semibold sm:w-40">
                {title}
                <span className="mt-1 block font-normal text-muted max-sm:hidden">{MOTORS[motor].label}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-ink">
            <th scope="row" className="py-2.5 pr-3 text-left font-semibold">
              Rata-rata kelas
            </th>
            {cases.map(({ id }) => {
              const average = averageOf(id);
              return (
                <td key={id} className="py-2.5 pl-3">
                  {average === null ? <span className="text-muted">belum ada</span> : <Total value={average} />}
                </td>
              );
            })}
          </tr>
          {students.map((student) => (
            <tr key={student.id} className="border-b border-line">
              <th scope="row" className="py-2.5 pr-3 text-left font-normal">
                {student.name}
              </th>
              {cases.map(({ id: caseId }) => {
                const isThisCell = (attempt: { studentId: string; caseId: string }) =>
                  attempt.studentId === student.id && attempt.caseId === caseId;
                const result = graded.find(isThisCell);
                const ongoing = unfinished.find(isThisCell);
                return (
                  <td key={caseId} className="py-2.5 pl-3">
                    {result ? (
                      <Total value={result.total} />
                    ) : (
                      <span className="text-muted">
                        {ongoing ? `langkah ${ongoing._count.steps}` : "belum"}
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Total({ value }: { value: number }) {
  return (
    <>
      <span className="font-semibold">{value}</span>
      <span aria-hidden="true" className="mt-1 block h-1 bg-line">
        <span className="block h-full bg-ink" style={{ width: `${value}%` }} />
      </span>
    </>
  );
}
