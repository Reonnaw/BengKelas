"use client";

import { useId } from "react";
import drawings from "@/lib/drawings.json";
import type { MotorId, SystemId } from "@/lib/guide/types";

export type PictureProps = {
  of: SystemId | MotorId;
  /** Motor tempat sistemnya terpasang. Dipakai kalau bentuk part-nya berbeda di tiap motor. */
  motor?: MotorId;
  selected?: string | readonly string[] | null;
  removed?: ReadonlySet<string>;
  onSelect?: (part: string) => void;
  onHover?: (part: string | null) => void;
};

type Drawing = (typeof drawings)[SystemId | MotorId];

const VARIANTS: Partial<Record<string, Drawing>> = drawings;

const NO_PARTS: ReadonlySet<string> = new Set();

/** Mengubah abu-abu menjadi kuning. Bagian yang gelap tetap lebih gelap, supaya bentuknya terbaca. */
const GRAY_TO_YELLOW = `
  0.50 0 0 0 0.64
  0.40 0 0 0 0.47
  0.10 0 0 0 0
  0    0 0 1 0`;

// shortcut: gambar dan garis part dirender dari model 3D di luar repo, render ulang kalau bentuk part berubah.
/** Semua part terurai dalam satu gambar. Garis tepi tiap part dipakai untuk mewarnai dan memilihnya. */
export default function Picture({ of, motor, selected, removed = NO_PARTS, onSelect, onHover }: PictureProps) {
  const id = useId();
  const { image, width, height, parts } = VARIANTS[`${of}_${motor}`] ?? drawings[of];
  const selectedParts: readonly string[] = typeof selected === "string" ? [selected] : (selected ?? []);
  const outlines = Object.entries<string>(parts);
  const clip = (isShown: (part: string) => boolean) =>
    outlines
      .filter(([part]) => isShown(part))
      .map(([part, outline]) => <path key={part} d={outline} clipRule="evenodd" />);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="size-full" aria-hidden="true">
      <clipPath id={`${id}-installed`}>{clip((part) => !removed.has(part))}</clipPath>
      <clipPath id={`${id}-selected`}>{clip((part) => selectedParts.includes(part))}</clipPath>
      <filter id={`${id}-yellow`} colorInterpolationFilters="sRGB">
        <feColorMatrix values={GRAY_TO_YELLOW} />
      </filter>
      <image href={image} width={width} height={height} opacity={removed.size > 0 ? 0.3 : 1} />
      <image href={image} width={width} height={height} clipPath={`url(#${id}-installed)`} />
      <image
        href={image}
        width={width}
        height={height}
        clipPath={`url(#${id}-selected)`}
        filter={`url(#${id}-yellow)`}
        opacity={selectedParts.some((part) => removed.has(part)) ? 0.5 : 1}
      />
      {outlines.map(([part, outline]) => (
        <path
          key={part}
          d={outline}
          fillRule="evenodd"
          vectorEffect="non-scaling-stroke"
          className={`fill-transparent ${selectedParts.includes(part) ? "stroke-ink stroke-2" : "stroke-transparent stroke-10"} ${
            onSelect ? "cursor-pointer hover:fill-active/25" : ""
          }`}
          onClick={() => onSelect?.(part)}
          onPointerEnter={() => onHover?.(part)}
          onPointerLeave={() => onHover?.(null)}
        />
      ))}
    </svg>
  );
}
