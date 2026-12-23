"use client";

import Link from "next/link";
import { useRouter, useSelectedLayoutSegment } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { DiscBrakeCanvas } from "@/components/models/canvases";
import { ModelFrame } from "@/components/viewer/model-frame";
import type { Component } from "@/generated/prisma/enums";
import { COMPONENT_LABELS, COMPONENTS } from "@/lib/brake";
import { findPartBySlug, partPath } from "@/lib/part-guide";

const ALL_PARTS: ReadonlySet<Component> = new Set(COMPONENTS);
const NO_PARTS: ReadonlySet<Component> = new Set();

/** Rem 3D dan daftar part. Tidak dimuat ulang saat berpindah dari satu part ke part lain. */
export function LearnView() {
  const router = useRouter();
  const selected = findPartBySlug(useSelectedLayoutSegment());
  const [isApart, setIsApart] = useState(false);

  function openPart(part: string) {
    const component = COMPONENTS.find((other) => other === part);
    if (component) router.push(partPath(component), { scroll: false });
  }

  return (
    <div className="lg:sticky lg:top-0 lg:flex lg:h-[calc(100dvh-3.75rem)] lg:max-h-[52rem] lg:flex-col lg:self-start lg:border-l lg:border-line">
      <div className="relative h-[42dvh] min-h-64 lg:h-auto lg:flex-1">
        <ModelFrame>
          <DiscBrakeCanvas
            removed={isApart ? ALL_PARTS : NO_PARTS}
            selected={selected}
            isolateSelected={!isApart}
            onSelect={openPart}
          />
        </ModelFrame>
        <button
          type="button"
          className="btn btn-secondary absolute top-3 right-4"
          onClick={() => setIsApart(!isApart)}
        >
          {isApart ? "Rakit lagi" : "Urai semua"}
        </button>
      </div>
      <PartNav selected={selected} />
    </div>
  );
}

function PartNav({ selected }: { selected: Component | null }) {
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    const current = list?.querySelector<HTMLElement>("[aria-current]");
    if (list && current) list.scrollLeft = current.offsetLeft - (list.clientWidth - current.offsetWidth) / 2;
  }, [selected]);

  return (
    <nav aria-label="Daftar part">
      <ul
        ref={listRef}
        className="relative flex overflow-x-auto [scrollbar-width:none] border-y border-line lg:grid lg:grid-cols-4 lg:border-b-0"
      >
        {COMPONENTS.map((component) => (
          <li key={component} className="shrink-0 border-r border-line lg:border-b">
            <Link
              href={partPath(component)}
              scroll={false}
              aria-current={component === selected ? "page" : undefined}
              className={`flex min-h-12 items-center px-4 font-semibold whitespace-nowrap -outline-offset-3 ${
                component === selected ? "bg-active" : "hover:bg-panel"
              }`}
            >
              {COMPONENT_LABELS[component]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
