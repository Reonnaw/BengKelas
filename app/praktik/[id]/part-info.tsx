import Link from "next/link";
import type { Component, Motor } from "@/generated/prisma/enums";
import { MOTORS, partPath } from "@/lib/guide";
import { DISC_BRAKE_GUIDE } from "@/lib/guide/disc-brake";

/** Penjelasan singkat part yang dipilih, supaya siswa tidak perlu keluar dari ruang praktik. */
export function PartInfo({ component, motor }: { component: Component; motor: Motor }) {
  const { label, role } = DISC_BRAKE_GUIDE.parts[component];

  return (
    <details className="group absolute top-3 right-4 max-w-[min(22rem,calc(100%-2rem))] rounded-base border border-line bg-white">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-3 font-semibold hover:bg-panel [&::-webkit-details-marker]:hidden">
        <span className="group-open:hidden">Fungsi part</span>
        <span className="hidden group-open:inline">{label}</span>
        <span className="hidden font-normal underline underline-offset-4 group-open:inline">Tutup</span>
      </summary>
      <div className="border-t border-line px-3 pt-2 pb-1">
        <p>{role}</p>
        <Link
          href={partPath(MOTORS[motor], DISC_BRAKE_GUIDE, component)}
          className="link inline-flex min-h-11 items-center"
        >
          Baca penjelasan lengkap
        </Link>
      </div>
    </details>
  );
}
