/** Skor beserta batangnya. Batang yang penuh berarti 100. */
export function ScoreBar({ value }: { value: number }) {
  return (
    <>
      <span className="font-semibold">{value}</span>
      <span aria-hidden="true" className="mt-1 block h-1 bg-line">
        <span className="block h-full bg-ink" style={{ width: `${value}%` }} />
      </span>
    </>
  );
}
