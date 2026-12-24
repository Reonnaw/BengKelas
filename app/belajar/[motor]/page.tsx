import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { findMotor } from "@/lib/guide";
import { SystemPicker } from "./system-picker";

type MotorPageProps = PageProps<"/belajar/[motor]">;

export async function generateMetadata({ params }: MotorPageProps): Promise<Metadata> {
  const motor = findMotor((await params).motor);
  return motor ? { title: `Belajar part ${motor.label.toLowerCase()}`, description: motor.summary } : {};
}

export default function MotorPage({ params }: MotorPageProps) {
  return (
    <Suspense fallback={<p role="status" className="p-4 sm:p-6">Memuat motor...</p>}>
      <MotorSystems params={params} />
    </Suspense>
  );
}

async function MotorSystems({ params }: Pick<MotorPageProps, "params">) {
  const motor = findMotor((await params).motor);
  if (!motor) notFound();

  return (
    <>
      <div className="px-4 pt-6 pb-5 sm:px-6 lg:pt-8">
        <h1 className="text-3xl">{motor.label}</h1>
        <p className="mt-2 text-lg">{motor.summary}</p>
        <p className="mt-2">Pilih sistem yang mau kamu pelajari. Ketuk di motornya, atau pilih dari daftar.</p>
        <Link href="/belajar" className="link mt-1 inline-flex min-h-11 items-center">
          Ganti motor
        </Link>
      </div>
      <SystemPicker motorId={motor.id} />
    </>
  );
}
