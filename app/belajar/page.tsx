import type { Metadata } from "next";
import Link from "next/link";
import { SYSTEMS, systemPath } from "@/lib/guide";

export const metadata: Metadata = {
  title: "Belajar part motor matic",
  description: "Fungsi, cara kerja, dan pemeriksaan part motor matic, dikelompokkan per sistem.",
};

export default function LearnPage() {
  return (
    <div className="px-4 pt-6 pb-16 sm:px-6 lg:pt-8">
      <h1 className="text-3xl">Belajar part motor matic</h1>
      <p className="mt-2">Pilih sistem yang mau kamu pelajari.</p>
      <ul className="mt-5 border-t border-ink">
        {SYSTEMS.map((system) => (
          <li key={system.id} className="border-b border-line">
            <Link href={systemPath(system)} className="-mx-2 block px-2 py-4 -outline-offset-3 hover:bg-panel">
              <span className="flex items-baseline justify-between gap-3">
                <span className="font-heading text-2xl font-semibold">{system.label}</span>
                <span>{Object.keys(system.parts).length} part</span>
              </span>
              <span className="mt-1 block">{system.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
