"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { useCurrentInView } from "@/components/use-current-in-view";
import { findSystem, MOTORS, motorPath, systemPath } from "@/lib/guide";
import type { MotorId } from "@/lib/guide/types";

/** Pindah antar sistem di motor yang sama tanpa kembali ke halaman motor. */
export function SystemTabs({ motorId }: { motorId: MotorId }) {
  const motor = MOTORS[motorId];
  const tabs = [
    { label: motor.label, path: motorPath(motor) },
    ...motor.systems.map((system) => ({ label: system.label, path: systemPath(motor, system) })),
  ];
  const system = findSystem(motor, useSelectedLayoutSegment() ?? "");
  const currentPath = system ? systemPath(motor, system) : motorPath(motor);
  const listRef = useCurrentInView<HTMLUListElement>(currentPath);

  return (
    <nav aria-label="Sistem motor" className="border-b border-line">
      <ul
        ref={listRef}
        className="relative mx-auto flex max-w-6xl gap-5 overflow-x-auto px-4 [scrollbar-width:none] sm:gap-8 sm:px-6"
      >
        {tabs.map(({ label, path }) => (
          <li key={path} className="shrink-0">
            <Link
              href={path}
              aria-current={path === currentPath ? "page" : undefined}
              className={`flex min-h-12 min-w-11 items-center justify-center border-b-4 pt-1 font-semibold -outline-offset-3 ${
                path === currentPath ? "border-active" : "border-transparent text-muted hover:text-ink"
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
