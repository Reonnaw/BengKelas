import Link from "next/link";
import { type ReactNode, useState } from "react";
import { Choice, ChoiceGrid } from "@/components/choice";
import { CheckIcon } from "@/components/icons";
import { ScaleDrawing } from "@/components/scale-drawing";
import { SystemImage } from "@/components/system-image";
import type { Component, Tool } from "@/generated/prisma/enums";
import { COMPONENT_LABELS, formatMm, readWithTool, TOOLS } from "@/lib/brake";
import { COMPLAINTS } from "@/lib/complaints";
import { MOTORS, systemPath } from "@/lib/guide";
import type { MotorId } from "@/lib/guide/types";
import type { Chapter } from "./chapters";

/** `step` adalah urutan adegan di bab ini. Negatif berarti babnya belum mulai. */
type DetailProps = { scenes: Chapter["scenes"]; step: number };

export const DETAILS: Record<Chapter["detail"], (props: DetailProps) => ReactNode> = {
  complaints: Complaints,
  steps: Steps,
  scale: ScaleReader,
  findings: Findings,
  systems: SystemLinks,
};

function Row({ isActive, children }: { isActive: boolean; children: ReactNode }) {
  return (
    <li className="border-b border-line">
      <div
        className={`-mx-2 flex min-h-9 items-center justify-between gap-3 px-2 transition-colors duration-300 lg:min-h-11 ${
          isActive ? "bg-active" : ""
        }`}
      >
        {children}
      </div>
    </li>
  );
}

/** Motor yang remnya terlihat di sebelah adalah motor matic. */
function Complaints({ step }: DetailProps) {
  return (
    <ul className="mt-4 border-t border-ink">
      {(Object.keys(COMPLAINTS) as MotorId[]).map((motor) => (
        <Row key={motor} isActive={step === 0 && motor === "MATIC"}>
          <span className="py-2.5 leading-snug">
            <span className="block font-heading text-xl font-semibold">“{COMPLAINTS[motor].complaint}”</span>
            {MOTORS[motor].label}
          </span>
        </Row>
      ))}
    </ul>
  );
}

function Steps({ scenes, step }: DetailProps) {
  return (
    <ol className="mt-4 border-t border-ink">
      {scenes.map(
        ({ selected }, i) =>
          selected && (
            <Row key={selected} isActive={i === step}>
              <span className="flex items-baseline gap-3">
                <span className="w-3 tabular-nums">{i + 1}</span>
                <span className="font-heading text-xl font-semibold">{COMPONENT_LABELS[selected]}</span>
              </span>
              {i < step && <CheckIcon />}
            </Row>
          ),
      )}
    </ol>
  );
}

const CHECKED_FOR: Record<Component, string | null> = {
  INNER_PAD: "tebalnya",
  OUTER_PAD: "tebalnya",
  DISC: "tebalnya",
  CALIPER_BODY: "kering atau basah",
  PISTON: "lancar atau seret",
  PISTON_SEAL: "lentur atau mengeras",
  PAD_PIN: null,
  CALIPER_BOLTS: null,
};

function Findings({ scenes, step }: DetailProps) {
  return (
    <ul className="mt-4 border-t border-ink">
      {scenes.map(
        ({ selected }, i) =>
          selected && (
            <Row key={selected} isActive={i === step}>
              <span className="font-heading text-xl font-semibold">{COMPONENT_LABELS[selected]}</span>
              <span>{CHECKED_FOR[selected]}</span>
            </Row>
          ),
      )}
    </ul>
  );
}

/** Di atas ukuran ini, skala utamanya ikut bergeser dan sulit diikuti mata. */
const WIDEST_MM = 3.9;

/** Skala yang sama dengan di ruang praktik, tetapi bisa digeser dan hasil bacanya ditulis. */
function ScaleReader() {
  const [tool, setTool] = useState<Tool>("VERNIER_CALIPER");
  const [openMm, setOpenMm] = useState(2.34);
  const valueMm = readWithTool(tool, openMm);
  const reading = formatMm(valueMm, tool);

  return (
    <div className="mt-4">
      <ChoiceGrid legend="Pilih alat ukur">
        {(Object.keys(TOOLS) as Tool[]).map((id) => (
          <Choice key={id} type="radio" name="tool" isChecked={id === tool} onChange={() => setTool(id)}>
            <span className="font-semibold">{TOOLS[id].label}</span>
          </Choice>
        ))}
      </ChoiceGrid>
      <div className="mt-3">
        <ScaleDrawing tool={tool} valueMm={valueMm} />
      </div>
      <label className="flex min-h-12 items-center gap-3 font-semibold">
        Geser
        <input
          type="range"
          min={0}
          max={WIDEST_MM}
          step={10 ** -TOOLS[tool].decimals}
          value={valueMm}
          aria-valuetext={reading}
          onChange={(event) => setOpenMm(event.target.valueAsNumber)}
          className="h-11 min-w-0 flex-1 cursor-pointer"
        />
        <output className="w-24 text-right font-heading text-2xl tabular-nums">{reading}</output>
      </label>
    </div>
  );
}

function SystemLinks({ scenes, step }: DetailProps) {
  const active = scenes[step]?.system;

  return (
    <>
      <ul className="mt-4 border-t border-ink">
        {MOTORS.MATIC.systems.map((system) => (
          <li key={system.id} className="border-b border-line">
            <Link
              href={systemPath(MOTORS.MATIC, system)}
              className={`-mx-2 flex min-h-14 items-center gap-3 px-2 py-1 -outline-offset-3 transition-colors duration-300 hover:bg-white ${
                system.id === active ? "bg-active hover:bg-active" : ""
              }`}
            >
              <SystemImage systemId={system.id} motorId="MATIC" sizes="4rem" className="h-12 w-16 object-contain lg:h-14" />
              <span className="flex-1 font-heading text-2xl font-semibold">{system.label}</span>
              <span>{Object.keys(system.parts).length} part</span>
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/belajar" className="link mt-2 inline-flex min-h-11 items-center">
        Lihat motor manual dan motor kopling
      </Link>
    </>
  );
}
