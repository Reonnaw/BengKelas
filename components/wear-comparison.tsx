"use client";

import { useMemo, useState } from "react";
import { Choice, ChoiceGrid } from "@/components/choice";
import { WearCanvas } from "@/components/models/canvases";
import { ModelFrame } from "@/components/viewer/model-frame";
import { useViewMode } from "@/components/viewer/view-mode";
import type { Component, Motor } from "@/generated/prisma/enums";
import { COMPONENT_LABELS, type VisiblePads } from "@/lib/brake";

type WearComparisonProps = {
  motor: Motor;
  pads: VisiblePads;
  /** Part yang harus diganti, beserta tanda rusaknya. */
  parts: readonly { component: Component; fault: string }[];
};

/** Bentuk part yang rusak sebelum dan sesudah diganti, untuk siswa yang salah menentukannya. */
export function WearComparison({ motor, pads, parts }: WearComparisonProps) {
  const [isReplaced, setIsReplaced] = useState(false);
  const isPicture = useViewMode() === "2D";
  const components = useMemo(() => parts.map(({ component }) => component), [parts]);

  return (
    <section className="mt-8 grid border border-line md:grid-cols-[1fr_20rem] lg:grid-cols-[1fr_24rem]">
      <div className="h-80 border-line max-md:border-b md:h-96 md:border-r">
        <ModelFrame picture={{ of: "DISC_BRAKE", motor, selected: components }}>
          <WearCanvas motor={motor} parts={components} pads={pads} isReplaced={isReplaced} />
        </ModelFrame>
      </div>
      <div className="p-4 sm:p-6">
        <h2 className="text-2xl">Part yang rusak</h2>
        <p className="mt-1 mb-4">Bandingkan bentuknya sebelum dan sesudah diganti.</p>
        <ChoiceGrid legend="Keadaan part">
          <Choice type="radio" name="wear" isChecked={!isReplaced} onChange={() => setIsReplaced(false)}>
            Sebelum
          </Choice>
          <Choice type="radio" name="wear" isChecked={isReplaced} onChange={() => setIsReplaced(true)}>
            Sesudah
          </Choice>
        </ChoiceGrid>
        <ul role="status" className="mt-4 space-y-2">
          {parts.map(({ component, fault }) => (
            <li key={component}>
              <strong>{COMPONENT_LABELS[component]}</strong>: {isReplaced ? "part baru" : fault}.
            </li>
          ))}
        </ul>
        <p className="mt-4 text-muted">
          {isPicture ? "Gambar 2D tidak menunjukkan keausan. Tekan 3D untuk melihatnya." : "Keausannya diperjelas supaya mudah terlihat."}
        </p>
      </div>
    </section>
  );
}
