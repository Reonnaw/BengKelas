import type { Metadata } from "next";
import Link from "next/link";
import { Fact } from "@/components/fact";
import { MotorImage } from "@/components/motor-image";
import { SiteFooter } from "@/components/site-footer";
import { SystemImage } from "@/components/system-image";
import { MOTORS, motorPath, systemPath } from "@/lib/guide";
import type { MotorGuide } from "@/lib/guide/types";

export const metadata: Metadata = {
  title: "Belajar part motor",
  description: "Pilih motor matic, manual, atau kopling, lalu bongkar sistemnya satu per satu dalam 3D.",
};

export default function ChooseMotorPage() {
  return (
    <>
      <main>
        <div className="bg-panel">
          <div className="mx-auto max-w-6xl px-4 pt-8 pb-14 sm:px-6 sm:pt-12">
            <h1 className="text-4xl sm:text-5xl">Belajar part motor</h1>
            <p className="mt-3 max-w-prose text-lg">
              Rem dan mesin ketiganya mirip. Yang beda cara tenaga mesin sampai ke roda belakang.
            </p>
            <ul className="mt-6 grid gap-12 sm:gap-8 lg:mt-8 lg:grid-cols-3 lg:gap-x-10 lg:gap-y-0">
              {Object.values(MOTORS).map((motor) => (
                <MotorChoice key={motor.id} motor={motor} />
              ))}
            </ul>
          </div>
          <div aria-hidden="true" className="scale-edge h-4" />
        </div>
        <SystemCatalogue />
      </main>
      <SiteFooter />
    </>
  );
}

/** Seluruh kotaknya bisa ditekan. Di laptop, barisnya sejajar dengan motor di sebelahnya. */
function MotorChoice({ motor }: { motor: MotorGuide }) {
  return (
    <li className="group relative grid content-start sm:grid-cols-2 sm:gap-x-8 lg:row-span-4 lg:grid-cols-1 lg:grid-rows-subgrid">
      <MotorImage
        motorId={motor.id}
        preload
        sizes="(min-width: 64rem) 22rem, (min-width: 40rem) 50vw, 100vw"
        className="w-full sm:row-span-3 sm:self-center lg:row-span-1"
      />
      <h2 className="mt-3 text-2xl sm:mt-0 sm:self-end lg:mt-4 lg:text-3xl">
        <Link
          href={motorPath(motor)}
          className="-mx-1 px-1 underline decoration-1 underline-offset-4 transition-colors group-hover:bg-active group-hover:decoration-transparent after:absolute after:inset-0"
        >
          {motor.label}
        </Link>
      </h2>
      <p className="mt-2">{motor.summary}</p>
      <dl className="mt-4 border-t border-ink sm:self-start">
        <Fact label="Pindah gigi">{motor.gearShift}</Fact>
        <Fact label="Kopling">{motor.clutch}</Fact>
        <Fact label="Ke roda belakang">{motor.finalDrive}</Fact>
      </dl>
    </li>
  );
}

/** Tiap sistem sekali saja, dari motor pertama yang memakainya. */
const CATALOGUE = Object.values(MOTORS)
  .flatMap((motor) => motor.systems.map((system) => ({ motor, system })))
  .filter(({ system }, i, all) => i === all.findIndex((other) => other.system.id === system.id));

function SystemCatalogue() {
  const partCount = CATALOGUE.reduce((sum, { system }) => sum + Object.keys(system.parts).length, 0);

  return (
    <section className="mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6 lg:pt-16 lg:pb-24">
      <h2 className="text-3xl sm:text-4xl">Langsung ke sistemnya</h2>
      <p className="mt-2 max-w-prose text-lg">
        {CATALOGUE.length} sistem dan {partCount} part. Semuanya bisa diputar, diurai, dan dibongkar sesuai urutan.
      </p>
      <ul className="mt-6 grid grid-cols-2 border-t border-l border-line lg:grid-cols-4">
        {CATALOGUE.map(({ motor, system }) => (
          <li key={system.id} className="border-r border-b border-line">
            <Link
              href={systemPath(motor, system)}
              className="flex h-full flex-col p-3 -outline-offset-3 transition-colors hover:bg-active sm:p-5"
            >
              <SystemImage
                systemId={system.id}
                motorId={motor.id}
                sizes="(min-width: 64rem) 16rem, 45vw"
                className="aspect-[6/5] w-full object-contain"
              />
              <span className="mt-3 block font-heading text-xl font-semibold sm:text-2xl">{system.label}</span>
              <span className="block">
                {Object.keys(system.parts).length} part di {motor.label.toLowerCase()}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
