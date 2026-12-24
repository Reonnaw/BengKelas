import { notFound } from "next/navigation";
import { Suspense } from "react";
import { findMotor, MOTORS, toSlug } from "@/lib/guide";
import { SystemTabs } from "./system-tabs";

export function generateStaticParams() {
  return Object.values(MOTORS).map(({ label }) => ({ motor: toSlug(label) }));
}

export default function MotorLayout({ params, children }: LayoutProps<"/belajar/[motor]">) {
  return (
    <>
      <Suspense fallback={<div className="min-h-12 border-b border-line" />}>
        <MotorTabs params={params} />
      </Suspense>
      <main className="mx-auto max-w-6xl lg:grid lg:grid-cols-[1fr_24rem]">{children}</main>
    </>
  );
}

async function MotorTabs({ params }: Pick<LayoutProps<"/belajar/[motor]">, "params">) {
  const motor = findMotor((await params).motor);
  if (!motor) notFound();
  return <SystemTabs motorId={motor.id} />;
}
