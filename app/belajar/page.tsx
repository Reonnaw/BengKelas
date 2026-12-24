import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { MOTORS, motorPath } from "@/lib/guide";
import type { MotorGuide, MotorId } from "@/lib/guide/types";
import koplingImage from "@/public/parkir-kopling.webp";
import manualImage from "@/public/parkir-manual.webp";
import maticImage from "@/public/parkir-matic.webp";

export const metadata: Metadata = {
  title: "Belajar part motor",
  description: "Pilih motor matic, manual, atau kopling, lalu bongkar sistemnya satu per satu dalam 3D.",
};

const IMAGES: Record<MotorId, StaticImageData> = {
  MATIC: maticImage,
  MANUAL: manualImage,
  KOPLING: koplingImage,
};

export default function ChooseMotorPage() {
  return (
    <main className="min-h-[calc(100dvh-3.5rem)] bg-panel">
      <div className="mx-auto max-w-6xl px-4 pt-8 pb-16 sm:px-6 sm:pt-12">
        <h1 className="text-3xl sm:text-4xl">Belajar part motor</h1>
        <p className="mt-3 max-w-prose text-lg">
          Rem dan mesin ketiganya mirip. Yang beda cara tenaga mesin sampai ke roda belakang.
        </p>
        <ul className="mt-6 grid gap-12 sm:gap-8 lg:mt-8 lg:grid-cols-3 lg:gap-x-10 lg:gap-y-0">
          {Object.values(MOTORS).map((motor) => (
            <MotorChoice key={motor.id} motor={motor} />
          ))}
        </ul>
      </div>
    </main>
  );
}

/** Seluruh kotaknya bisa ditekan. Di laptop, barisnya sejajar dengan motor di sebelahnya. */
function MotorChoice({ motor }: { motor: MotorGuide }) {
  return (
    <li className="group relative grid content-start sm:grid-cols-2 sm:gap-x-8 lg:row-span-4 lg:grid-cols-1 lg:grid-rows-subgrid">
      <Image
        src={IMAGES[motor.id]}
        alt=""
        sizes="(min-width: 64rem) 22rem, (min-width: 40rem) 50vw, 100vw"
        className="w-full sm:row-span-3 sm:self-center lg:row-span-1"
        priority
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
        <Difference label="Pindah gigi" value={motor.gearShift} />
        <Difference label="Kopling" value={motor.clutch} />
        <Difference label="Ke roda belakang" value={motor.finalDrive} />
      </dl>
    </li>
  );
}

function Difference({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 border-b border-line py-2">
      <dt>{label}</dt>
      <dd className="text-right font-semibold">{value}</dd>
    </div>
  );
}
