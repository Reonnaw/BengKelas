import { notFound } from "next/navigation";
import { Suspense } from "react";
import { findSystem, SYSTEMS, systemPath } from "@/lib/guide";
import { SystemView } from "./system-view";

export function generateStaticParams() {
  return SYSTEMS.map((system) => ({ system: systemPath(system).split("/").at(-1) }));
}

export default function SystemLayout({ params, children }: LayoutProps<"/belajar/[system]">) {
  return (
    <>
      <Suspense fallback={<div className="h-[42dvh] min-h-64 bg-panel" />}>
        <SelectedSystem params={params} />
      </Suspense>
      <div className="px-4 pt-6 pb-16 sm:px-6 lg:border-l lg:border-line lg:pt-8">{children}</div>
    </>
  );
}

async function SelectedSystem({ params }: Pick<LayoutProps<"/belajar/[system]">, "params">) {
  const system = findSystem((await params).system);
  if (!system) notFound();
  return <SystemView key={system.id} system={system} />;
}
