import Link from "next/link";
import type { Component } from "@/generated/prisma/enums";
import { COMPONENT_LABELS } from "@/lib/brake";
import { PART_GUIDE, partPath } from "@/lib/part-guide";

/** Penjelasan singkat part yang dipilih, supaya siswa tidak perlu keluar dari ruang praktik. */
export function PartInfo({ component }: { component: Component }) {
  return (
    <details className="group absolute top-3 right-4 max-w-[min(22rem,calc(100%-2rem))] rounded-base border border-line bg-white">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-3 font-semibold hover:bg-panel [&::-webkit-details-marker]:hidden">
        <span className="group-open:hidden">Fungsi part</span>
        <span className="hidden group-open:inline">{COMPONENT_LABELS[component]}</span>
        <span className="hidden font-normal underline underline-offset-4 group-open:inline">Tutup</span>
      </summary>
      <div className="border-t border-line px-3 pt-2 pb-3">
        <p>{PART_GUIDE[component].role}</p>
        <Link href={partPath(component)} className="link mt-2 inline-block">
          Baca penjelasan lengkap
        </Link>
      </div>
    </details>
  );
}
