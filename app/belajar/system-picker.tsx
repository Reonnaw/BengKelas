"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ScooterCanvas } from "@/components/models/canvases";
import { ModelFrame } from "@/components/viewer/model-frame";
import { SYSTEMS, systemPath } from "@/lib/guide";
import type { SystemId } from "@/lib/guide/types";

/** Sistem yang disentuh di daftar menyala di motor, dan sebaliknya. */
export function SystemPicker() {
  const router = useRouter();
  const [highlighted, setHighlighted] = useState<SystemId | null>(null);

  function openSystem(id: SystemId) {
    const system = SYSTEMS.find((other) => other.id === id);
    if (system) router.push(systemPath(system));
  }

  return (
    <>
      <div className="h-[44dvh] min-h-64 lg:sticky lg:top-0 lg:order-first lg:row-span-2 lg:h-[calc(100dvh-7rem)] lg:max-h-[52rem] lg:border-l lg:border-line">
        <ModelFrame>
          <ScooterCanvas highlighted={highlighted} onHighlight={setHighlighted} onSelect={openSystem} />
        </ModelFrame>
      </div>
      <ul className="mx-4 mb-10 border-t border-ink sm:mx-6 lg:mb-16">
        {SYSTEMS.map((system) => (
          <li key={system.id} className="border-b border-line">
            <Link
              href={systemPath(system)}
              className={`-mx-2 block px-2 py-4 -outline-offset-3 transition-colors ${
                highlighted === system.id ? "bg-active" : ""
              }`}
              onPointerEnter={() => setHighlighted(system.id)}
              onPointerLeave={() => setHighlighted(null)}
              onFocus={() => setHighlighted(system.id)}
              onBlur={() => setHighlighted(null)}
            >
              <span className="flex items-baseline justify-between gap-3">
                <span className="font-heading text-2xl font-semibold">{system.label}</span>
                <span>{Object.keys(system.parts).length} part</span>
              </span>
              <span className="mt-1 block">{system.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
