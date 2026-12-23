"use client";

import { useEffect, useRef, useState } from "react";

type ScoreRow = { label: string; rule: string; points: number };

/** Tinggi penggaris untuk satu poin, dalam rem. */
const REM_PER_POINT = 0.46;
const FULL_SCORE = 100;

/** Garis panjang tiap 10 poin, sedang tiap 5, dan pendek di antaranya. */
const TICKS = Array.from({ length: FULL_SCORE + 1 }, (_, point) => {
  const length = point % 10 === 0 ? 22 : point % 5 === 0 ? 15 : 9;
  return `M0 ${point}h${length}`;
}).join("");
const TENS = Array.from({ length: FULL_SCORE / 10 + 1 }, (_, i) => i * 10);

/** Penggaris 100 poin. Alat ukurnya diam di layar, dan penggarisnya lewat saat halaman digulir. */
export function ScoreRuler({ rows }: { rows: readonly ScoreRow[] }) {
  const rulerRef = useRef<HTMLDivElement>(null);
  const readerRef = useRef<HTMLDivElement>(null);
  const reading = useReading(rulerRef, readerRef);

  return (
    <div className="grid grid-cols-[4.75rem_1fr] gap-x-4 py-10 sm:grid-cols-[8rem_1fr] sm:gap-x-8">
      <div ref={rulerRef} aria-hidden="true" className="relative border-r border-ink bg-panel">
        <svg viewBox="0 0 24 100" preserveAspectRatio="none" className="absolute inset-y-0 left-0 h-full w-6 overflow-visible">
          <path d={TICKS} className="stroke-ink" vectorEffect="non-scaling-stroke" />
        </svg>
        {TENS.map((point) => (
          <span
            key={point}
            className="absolute left-8 -translate-y-1/2 font-heading font-semibold tabular-nums"
            style={{ top: `${point}%` }}
          >
            {point}
          </span>
        ))}
        {/* Dilebihkan setengah tinggi alat ukur di kedua ujung, supaya garis kuningnya bisa sampai ke 0 dan 100. */}
        <div className="absolute inset-x-0 -inset-y-8 sm:-inset-y-10">
          <div
            ref={readerRef}
            className="sticky top-[42dvh] flex h-16 items-center justify-center bg-ink font-heading text-4xl font-semibold text-white tabular-nums sm:h-20 sm:text-5xl"
          >
            <span className="absolute inset-y-0 left-full my-auto h-1 w-4 bg-active sm:w-8" />
            {reading}
          </div>
        </div>
      </div>
      <dl>
        {rows.map(({ label, rule, points }, i) => {
          const start = rows.slice(0, i).reduce((sum, row) => sum + row.points, 0);
          const isMeasured = reading > start && reading <= start + points;
          return (
            <div
              key={label}
              className="border-t border-line pt-2 last:border-b"
              style={{ height: `${points * REM_PER_POINT}rem` }}
            >
              <dt className="flex items-baseline justify-between gap-3 font-heading text-2xl font-semibold sm:text-3xl">
                <span
                  className={`-ml-2 px-2 transition-colors duration-300 ${isMeasured ? "bg-active" : ""}`}
                >
                  {label}
                </span>
                <span className="tabular-nums">{points}</span>
              </dt>
              <dd className="mt-1 max-w-prose leading-snug sm:text-lg">{rule}</dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}

/** Angka di penggaris yang tepat berada di tengah alat ukur. */
function useReading(
  rulerRef: { current: HTMLElement | null },
  readerRef: { current: HTMLElement | null },
) {
  const [reading, setReading] = useState(0);

  useEffect(() => {
    function update() {
      const ruler = rulerRef.current?.getBoundingClientRect();
      const reader = readerRef.current?.getBoundingClientRect();
      if (!ruler || !reader) return;
      const middle = reader.top + reader.height / 2;
      setReading(Math.round(((middle - ruler.top) / ruler.height) * FULL_SCORE));
    }

    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, [rulerRef, readerRef]);

  return reading;
}
