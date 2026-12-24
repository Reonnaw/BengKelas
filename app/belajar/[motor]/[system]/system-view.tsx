"use client";

import Link from "next/link";
import { useRouter, useSelectedLayoutSegment } from "next/navigation";
import { useMemo, useState } from "react";
import { SYSTEM_CANVASES } from "@/components/models/canvases";
import { useCurrentInView } from "@/components/use-current-in-view";
import { ModelFrame } from "@/components/viewer/model-frame";
import { findPart, MOTORS, partPath } from "@/lib/guide";
import type { MotorId, SystemGuide } from "@/lib/guide/types";

const NO_PARTS: ReadonlySet<string> = new Set();

type SystemViewProps = { motorId: MotorId; system: SystemGuide };

/** Model dan daftar part. Tidak dimuat ulang saat berpindah dari satu part ke part lain. */
export function SystemView({ motorId, system }: SystemViewProps) {
  const router = useRouter();
  const selected = findPart(system, useSelectedLayoutSegment() ?? "");
  const [isApart, setIsApart] = useState(false);
  const allParts = useMemo(() => new Set(Object.keys(system.parts)), [system]);
  const SystemCanvas = SYSTEM_CANVASES[system.id];
  const openPart = (part: string) => router.push(partPath(MOTORS[motorId], system, part), { scroll: false });

  return (
    <div className="lg:sticky lg:top-0 lg:flex lg:h-[calc(100dvh-7rem)] lg:max-h-[52rem] lg:flex-col lg:self-start lg:border-l lg:border-line">
      <div className="h-[42dvh] min-h-64 lg:h-auto lg:min-h-0 lg:flex-1">
        <ModelFrame picture={{ of: system.id, selected, onSelect: openPart }}>
          <SystemCanvas
            removed={isApart ? allParts : NO_PARTS}
            selected={selected}
            isolateSelected={!isApart}
            onSelect={openPart}
          />
          <button
            type="button"
            className="btn btn-secondary absolute top-2 right-2 min-h-11 px-3 sm:top-3 sm:right-4 sm:px-5"
            onClick={() => setIsApart(!isApart)}
          >
            {isApart ? "Rakit lagi" : "Urai semua"}
          </button>
        </ModelFrame>
      </div>
      <PartNav motorId={motorId} system={system} selected={selected} />
    </div>
  );
}

function PartNav({ motorId, system, selected }: SystemViewProps & { selected: string | null }) {
  const listRef = useCurrentInView<HTMLUListElement>(selected);

  return (
    <nav aria-label="Daftar part">
      <ul
        ref={listRef}
        className="relative flex overflow-x-auto [scrollbar-width:none] border-y border-line lg:flex-wrap lg:border-b-0"
      >
        {Object.entries(system.parts).map(([part, { label }]) => (
          <li key={part} className="shrink-0 border-r border-line lg:grow lg:border-b">
            <Link
              href={partPath(MOTORS[motorId], system, part)}
              scroll={false}
              aria-current={part === selected ? "page" : undefined}
              className={`flex min-h-12 items-center px-4 font-semibold whitespace-nowrap -outline-offset-3 ${
                part === selected ? "bg-active" : "hover:bg-panel"
              }`}
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
