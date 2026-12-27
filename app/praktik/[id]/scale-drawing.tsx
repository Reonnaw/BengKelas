import type { Tool } from "@/generated/prisma/enums";

const WIDTH = 320;
const MIN_LEFT = 16;

/** Skala alat ukur seperti yang dilihat siswa. `valueMm` sudah dibulatkan ke ketelitian alatnya. */
export function ScaleDrawing({ tool, valueMm }: { tool: Tool; valueMm: number }) {
  return tool === "MICROMETER" ? <MicrometerScale valueMm={valueMm} /> : <VernierScale valueMm={valueMm} />;
}

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** Sepuluh garis skala geser sepanjang 9 mm, jadi hanya satu garis yang lurus dengan skala utama. */
function VernierScale({ valueMm }: { valueMm: number }) {
  const PX_PER_MM = 22.5;
  const EDGE = 66;
  const tenths = Math.round(valueMm * 10);
  const wholeMm = Math.floor(tenths / 10);
  const startMm = Math.max(0, wholeMm - 3);
  const x = (mm: number) => MIN_LEFT + (mm - startMm) * PX_PER_MM;

  return (
    <svg
      viewBox={`0 0 ${WIDTH} 132`}
      role="img"
      aria-label={`Skala jangka sorong. Garis nol skala bawah ada di ${
        tenths % 10 === 0 ? `garis ${wholeMm} mm` : `antara ${wholeMm} dan ${wholeMm + 1} mm`
      }. Garis skala bawah yang lurus dengan garis di atasnya: garis ke-${tenths % 10}.`}
      className="w-full font-heading text-[15px] font-semibold"
    >
      <rect x="0.5" y="10" width={WIDTH - 1} height={EDGE - 10} className="fill-white stroke-ink" />
      {range(startMm, startMm + 13).map((mm) => (
        <g key={mm}>
          <path d={`M${x(mm)} ${EDGE}v${mm % 5 === 0 ? -24 : -15}`} className="stroke-ink" strokeWidth="1.25" />
          {mm % 5 === 0 && (
            <text x={x(mm)} y={EDGE - 30} textAnchor="middle" className="fill-ink">
              {mm}
            </text>
          )}
        </g>
      ))}
      <text x={WIDTH - 6} y="26" textAnchor="end" className="fill-muted">
        mm
      </text>
      <rect x={x(valueMm) - 10} y={EDGE} width={9 * PX_PER_MM + 20} height="56" className="fill-panel stroke-ink" />
      {range(0, 10).map((line) => (
        <g key={line}>
          <path
            d={`M${x(valueMm + line * 0.9)} ${EDGE}v${line % 5 === 0 ? 24 : 15}`}
            className="stroke-ink"
            strokeWidth="1.25"
          />
          {line % 5 === 0 && (
            <text x={x(valueMm + line * 0.9)} y={EDGE + 42} textAnchor="middle" className="fill-ink">
              {line}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

/** Satu putaran tabung sama dengan 0,5 mm dan dibagi 50 garis. */
function MicrometerScale({ valueMm }: { valueMm: number }) {
  const PX_PER_MM = 44;
  const PX_PER_LINE = 13;
  const DATUM = 68;
  const hundredths = Math.round(valueMm * 100);
  const line = hundredths % 50;
  const lastHalf = Math.floor(hundredths / 50);
  const startMm = Math.max(0, Math.floor(valueMm) - 3);
  const x = (mm: number) => MIN_LEFT + (mm - startMm) * PX_PER_MM;
  const edge = x(valueMm);

  return (
    <svg
      viewBox={`0 0 ${WIDTH} 136`}
      role="img"
      aria-label={`Skala mikrometer. Garis terakhir yang terlihat di batang: ${(lastHalf / 2).toLocaleString("id-ID")} mm. Garis tabung putar yang lurus dengan garis mendatar: ${line}.`}
      className="w-full font-heading text-[15px] font-semibold"
    >
      <rect x="0.5" y="28" width={edge} height="80" className="fill-white stroke-ink" />
      <path d={`M${MIN_LEFT} ${DATUM}H${edge}`} className="stroke-ink" strokeWidth="1.25" />
      {range(startMm * 2, lastHalf).map((half) => (
        <g key={half}>
          <path d={`M${x(half / 2)} ${DATUM}v${half % 2 === 0 ? -16 : 16}`} className="stroke-ink" strokeWidth="1.25" />
          {half % 10 === 0 && (
            <text x={x(half / 2)} y={DATUM - 22} textAnchor="middle" className="fill-ink">
              {half / 2}
            </text>
          )}
        </g>
      ))}
      <path d={`M${edge} 4h${WIDTH - edge - 1}v128H${edge}z`} className="fill-panel stroke-ink" />
      {range(-4, 4).map((offset) => {
        const division = (line + offset + 50) % 50;
        const y = DATUM - offset * PX_PER_LINE;
        return (
          <g key={offset}>
            <path d={`M${edge} ${y}h${division % 5 === 0 ? 26 : 16}`} className="stroke-ink" strokeWidth="1.25" />
            {division % 5 === 0 && (
              <text x={edge + 32} y={y + 5} className="fill-ink">
                {division}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
