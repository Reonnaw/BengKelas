"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { findSystem, SYSTEMS, systemPath } from "@/lib/guide";
import { useCurrentInView } from "./use-current-in-view";

const TABS = [
  { label: "Motor", path: "/belajar" },
  ...SYSTEMS.map((system) => ({ label: system.label, path: systemPath(system) })),
];

/** Pindah antar sistem tanpa kembali ke halaman motor. */
export function SystemTabs() {
  const system = findSystem(useSelectedLayoutSegment() ?? "");
  const currentPath = system ? systemPath(system) : "/belajar";
  const listRef = useCurrentInView(currentPath);

  return (
    <nav aria-label="Sistem motor" className="border-b border-line">
      <ul
        ref={listRef}
        className="relative mx-auto flex max-w-6xl gap-5 overflow-x-auto px-4 [scrollbar-width:none] sm:gap-8 sm:px-6"
      >
        {TABS.map(({ label, path }) => (
          <li key={path} className="shrink-0">
            <Link
              href={path}
              aria-current={path === currentPath ? "page" : undefined}
              className={`flex min-h-12 items-center border-b-4 pt-1 font-semibold -outline-offset-3 ${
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
