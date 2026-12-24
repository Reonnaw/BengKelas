import { notFound } from "next/navigation";
import { Suspense } from "react";
import { findMotor, findSystem, toSlug } from "@/lib/guide";
import { SystemView } from "./system-view";

type SystemLayoutProps = LayoutProps<"/belajar/[motor]/[system]">;

export function generateStaticParams({ params }: { params: { motor: string } }) {
  return findMotor(params.motor)?.systems.map(({ label }) => ({ system: toSlug(label) })) ?? [];
}

export default function SystemLayout({ params, children }: SystemLayoutProps) {
  return (
    <>
      <Suspense fallback={<div className="h-[42dvh] min-h-64 bg-panel" />}>
        <SelectedSystem params={params} />
      </Suspense>
      <div className="px-4 pt-6 pb-16 sm:px-6 lg:border-l lg:border-line lg:pt-8">{children}</div>
    </>
  );
}

async function SelectedSystem({ params }: Pick<SystemLayoutProps, "params">) {
  const slugs = await params;
  const motor = findMotor(slugs.motor);
  const system = motor && findSystem(motor, slugs.system);
  if (!system) notFound();
  return <SystemView key={system.id} motorId={motor.id} system={system} />;
}
