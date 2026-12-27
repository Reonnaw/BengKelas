"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { MOTOR_CANVASES } from "@/components/models/canvases";
import { SystemImage } from "@/components/system-image";
import { ModelFrame } from "@/components/viewer/model-frame";
import { MOTORS, systemPath } from "@/lib/guide";
import type { MotorId } from "@/lib/guide/types";

/** Sistem yang disentuh di daftar menyala di motor, dan sebaliknya. */
export function SystemPicker({ motorId }: { motorId: MotorId }) {
  const router = useRouter();
  const motor = MOTORS[motorId];
  const MotorCanvas = MOTOR_CANVASES[motorId];
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const [isSolid, setIsSolid] = useState(false);

  function openSystem(id: string) {
    const system = motor.systems.find((other) => other.id === id);
    if (system) router.push(systemPath(motor, system));
  }

  return (
    <>
      <div className="h-[44dvh] min-h-64 lg:sticky lg:top-0 lg:order-first lg:row-span-2 lg:h-[calc(100dvh-7rem)] lg:max-h-[52rem] lg:border-l lg:border-line">
        <ModelFrame
          picture={{ of: motorId, selected: highlighted, onHover: setHighlighted, onSelect: openSystem }}
        >
          <MotorCanvas isSolid={isSolid} highlighted={highlighted} onHighlight={setHighlighted} onSelect={openSystem} />
          <button
            type="button"
            className="btn btn-secondary absolute top-2 right-2 min-h-11 px-3 sm:top-3 sm:right-4 sm:px-5"
            onClick={() => setIsSolid(!isSolid)}
          >
            {isSolid ? "Lihat isinya" : "Lihat bodinya"}
          </button>
        </ModelFrame>
      </div>
      <ul className="mx-4 mb-10 border-t border-ink sm:mx-6 lg:mb-16">
        {motor.systems.map((system) => (
          <li key={system.id} className="border-b border-line">
            <Link
              href={systemPath(motor, system)}
              className={`-mx-2 grid grid-cols-[5.5rem_1fr] items-center gap-4 px-2 py-3 -outline-offset-3 transition-colors ${
                highlighted === system.id ? "bg-active" : ""
              }`}
              onPointerEnter={() => setHighlighted(system.id)}
              onPointerLeave={() => setHighlighted(null)}
              onFocus={() => setHighlighted(system.id)}
              onBlur={() => setHighlighted(null)}
            >
              <SystemImage systemId={system.id} motorId={motorId} sizes="5.5rem" className="h-20 w-full object-contain" />
              <span>
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-heading text-2xl font-semibold">{system.label}</span>
                  <span className="shrink-0">{Object.keys(system.parts).length} part</span>
                </span>
                <span className="mt-1 block leading-snug">{system.summary}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
