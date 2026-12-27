import { type FormEvent, useState } from "react";
import type { Component, Tool } from "@/generated/prisma/enums";
import { COMPONENT_LABELS, TOOLS } from "@/lib/brake";
import { type Feedback, PanelLayout } from "./panel";
import { ScaleDrawing } from "@/components/scale-drawing";

/** Alat ukur yang sudah menempel di komponen, tetapi belum dibaca siswa. */
export type OpenScale = { component: Component; tool: Tool; valueMm: number };

type ScalePanelProps = {
  scale: OpenScale;
  feedback: Feedback | null;
  isSaving: boolean;
  onRead: (readMm: number) => void;
  onCancel: () => void;
};

const HOW_TO_READ: Record<Tool, string> = {
  VERNIER_CALIPER:
    "Skala atas menunjukkan milimeter. Lihat garis nol skala bawah: garis atas terakhir di sebelah kirinya adalah milimeter utuhnya. Lalu cari garis skala bawah yang lurus dengan garis di atasnya. Nomor garis itu persepuluhan milimeternya.",
  MICROMETER:
    "Garis atas di batang berjarak 1 mm, dan garis bawah menandai setengahnya. Baca garis terakhir yang terlihat. Lalu tambahkan garis tabung putar yang lurus dengan garis mendatar. Satu garisnya 0,01 mm.",
};

export function ScalePanel({ scale: { component, tool, valueMm }, feedback, isSaving, onRead, onCancel }: ScalePanelProps) {
  const [text, setText] = useState("");
  const readMm = /^\d{1,2}([.,]\d{1,2})?$/.test(text.trim()) ? Number(text.trim().replace(",", ".")) : null;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (readMm !== null && !isSaving) onRead(readMm);
  }

  return (
    <PanelLayout
      feedback={feedback}
      action={
        <form className="flex items-center gap-3" onSubmit={handleSubmit}>
          <label className="flex items-center gap-2 font-semibold">
            Terbaca
            <input
              value={text}
              onChange={(event) => setText(event.target.value)}
              inputMode="decimal"
              autoComplete="off"
              maxLength={5}
              className="min-h-12 w-20 rounded-base border border-muted bg-white px-2 font-heading text-2xl tabular-nums hover:border-ink"
            />
            mm
          </label>
          <button className="btn btn-primary flex-1 px-2" disabled={readMm === null || isSaving}>
            Simpan
          </button>
        </form>
      }
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl leading-tight">
          {COMPONENT_LABELS[component]}, {TOOLS[tool].label.toLowerCase()}
        </h2>
        <button type="button" className="link min-h-11 shrink-0 cursor-pointer" disabled={isSaving} onClick={onCancel}>
          Lepas alat
        </button>
      </div>
      <ScaleDrawing tool={tool} valueMm={valueMm} />
      <details className="mt-1">
        <summary className="link flex min-h-11 w-fit cursor-pointer items-center">Cara membaca skala ini</summary>
        <p className="pb-2">{HOW_TO_READ[tool]}</p>
      </details>
    </PanelLayout>
  );
}
