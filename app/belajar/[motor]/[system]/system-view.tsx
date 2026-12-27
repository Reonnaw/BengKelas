"use client";

import Link from "next/link";
import { useRouter, useSelectedLayoutSegment } from "next/navigation";
import { useMemo, useState } from "react";
import { SYSTEM_CANVASES } from "@/components/models/canvases";
import { useCurrentInView } from "@/components/use-current-in-view";
import { ModelFrame } from "@/components/viewer/model-frame";
import { findBlockingParts, findPart, MOTORS, partPath } from "@/lib/guide";
import type { MotorId, SystemGuide } from "@/lib/guide/types";
import { joinLabels } from "@/lib/labels";

const NO_PARTS: ReadonlySet<string> = new Set();

const PART_LIST =
  "relative flex overflow-x-auto [scrollbar-width:none] border-y border-line lg:flex-wrap lg:border-b-0";
const PART_ITEM = "shrink-0 border-r border-line lg:grow lg:border-b";
const PART_BUTTON = "flex min-h-12 w-full items-center px-4 font-semibold whitespace-nowrap -outline-offset-3";

/** Latihan melepas semua part sesuai urutan. Hasilnya tidak disimpan. */
type Drill = { removed: ReadonlySet<string>; mistakes: number; touched: string | null; message: string };

const NEW_DRILL: Drill = { removed: NO_PARTS, mistakes: 0, touched: null, message: "Ketuk part yang bisa dilepas lebih dulu." };

type SystemViewProps = { motorId: MotorId; system: SystemGuide };

/** Model dan daftar part. Tidak dimuat ulang saat berpindah dari satu part ke part lain. */
export function SystemView({ motorId, system }: SystemViewProps) {
  const router = useRouter();
  const selected = findPart(system, useSelectedLayoutSegment() ?? "");
  const [isApart, setIsApart] = useState(false);
  const [drill, setDrill] = useState<Drill | null>(null);
  const allParts = useMemo(() => new Set(Object.keys(system.parts)), [system]);
  const SystemCanvas = SYSTEM_CANVASES[system.id];
  const openPart = (part: string) => router.push(partPath(MOTORS[motorId], system, part), { scroll: false });

  function tryRemove(part: string) {
    if (!drill || drill.removed.has(part)) return;
    const { label } = system.parts[part];
    const blockers = findBlockingParts(system, part, drill.removed);
    if (blockers.length > 0) {
      const labels = joinLabels(blockers.map((blocker) => system.parts[blocker].label));
      setDrill({ ...drill, mistakes: drill.mistakes + 1, touched: part, message: `${label} belum bisa. Lepas ${labels} dulu.` });
      return;
    }
    const removed = new Set(drill.removed).add(part);
    const leftCount = allParts.size - removed.size;
    const message =
      leftCount > 0 ? `${label} dilepas. Tinggal ${leftCount} part.` : `Semua part terlepas, ${drill.mistakes} kali salah.`;
    setDrill({ ...drill, removed, touched: part, message });
  }

  return (
    <div className="lg:sticky lg:top-0 lg:flex lg:h-[calc(100dvh-7rem)] lg:max-h-[52rem] lg:flex-col lg:self-start lg:border-l lg:border-line">
      <div className="h-[42dvh] min-h-64 lg:h-auto lg:min-h-0 lg:flex-1">
        <ModelFrame
          picture={
            drill
              ? { of: system.id, motor: motorId, selected: drill.touched, removed: drill.removed, onSelect: tryRemove }
              : { of: system.id, motor: motorId, selected, onSelect: openPart }
          }
        >
          {drill ? (
            <SystemCanvas motor={motorId} removed={drill.removed} selected={drill.touched} onSelect={tryRemove} />
          ) : (
            <SystemCanvas
              motor={motorId}
              removed={isApart ? allParts : NO_PARTS}
              selected={selected}
              isolateSelected={!isApart}
              onSelect={openPart}
            />
          )}
          {!drill && (
            <button
              type="button"
              className="btn btn-secondary absolute top-2 right-2 min-h-11 px-3 sm:top-3 sm:right-4 sm:px-5"
              onClick={() => setIsApart(!isApart)}
            >
              {isApart ? "Rakit lagi" : "Urai semua"}
            </button>
          )}
        </ModelFrame>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-2 sm:px-6">
        <p role="status" className="leading-tight font-semibold tabular-nums">
          {drill ? drill.message : "Bisa membongkarnya sesuai urutan?"}
        </p>
        <button type="button" className="btn btn-secondary min-h-11 shrink-0 px-3" onClick={() => setDrill(drill ? null : NEW_DRILL)}>
          {drill ? "Selesai latihan" : "Latihan bongkar"}
        </button>
      </div>
      {drill ? (
        <DrillParts system={system} removed={drill.removed} onRemove={tryRemove} />
      ) : (
        <PartNav motorId={motorId} system={system} selected={selected} />
      )}
    </div>
  );
}

function PartNav({ motorId, system, selected }: SystemViewProps & { selected: string | null }) {
  const listRef = useCurrentInView<HTMLUListElement>(selected);

  return (
    <nav aria-label="Daftar part">
      <ul ref={listRef} className={PART_LIST}>
        {Object.entries(system.parts).map(([part, { label }]) => (
          <li key={part} className={PART_ITEM}>
            <Link
              href={partPath(MOTORS[motorId], system, part)}
              scroll={false}
              aria-current={part === selected ? "page" : undefined}
              className={`${PART_BUTTON} ${part === selected ? "bg-active" : "hover:bg-panel"}`}
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

type DrillPartsProps = { system: SystemGuide; removed: ReadonlySet<string>; onRemove: (part: string) => void };

/** Diurutkan menurut abjad, karena urutan materinya adalah urutan bongkar. */
function DrillParts({ system, removed, onRemove }: DrillPartsProps) {
  const parts = Object.entries(system.parts).sort(([, a], [, b]) => a.label.localeCompare(b.label, "id"));

  return (
    <ul aria-label="Part yang dilepas" className={PART_LIST}>
      {parts.map(([part, { label }]) => (
        <li key={part} className={PART_ITEM}>
          <button
            type="button"
            disabled={removed.has(part)}
            className={`${PART_BUTTON} enabled:cursor-pointer enabled:hover:bg-panel disabled:text-muted disabled:line-through`}
            onClick={() => onRemove(part)}
          >
            {label}
          </button>
        </li>
      ))}
    </ul>
  );
}
