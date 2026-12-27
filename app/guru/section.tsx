import type { ReactNode } from "react";

export function ClassSection({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <section className="grid gap-x-16 gap-y-4 border-line not-first:border-t not-first:pt-8 not-last:pb-10 lg:grid-cols-[16rem_1fr]">
      <div className="lg:sticky lg:top-6 lg:self-start">
        <h2 className="text-2xl sm:text-3xl">{title}</h2>
        <p className="mt-2 text-muted">{note}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
