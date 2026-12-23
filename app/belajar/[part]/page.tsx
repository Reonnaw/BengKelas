import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import type { Component } from "@/generated/prisma/enums";
import { COMPONENT_LABELS, COMPONENTS, findRemoveBlockers } from "@/lib/brake";
import { findPartBySlug, PART_GUIDE, partPath } from "@/lib/part-guide";
import { listLabels } from "@/lib/practice";

export function generateStaticParams() {
  return COMPONENTS.map((component) => ({ part: PART_GUIDE[component].slug }));
}

export async function generateMetadata({ params }: PageProps<"/belajar/[part]">): Promise<Metadata> {
  const component = findPartBySlug((await params).part);
  if (!component) return {};
  return { title: COMPONENT_LABELS[component], description: PART_GUIDE[component].role };
}

export default function PartPage({ params }: PageProps<"/belajar/[part]">) {
  return (
    <Suspense fallback={<p role="status">Memuat penjelasan part...</p>}>
      <PartArticle params={params} />
    </Suspense>
  );
}

async function PartArticle({ params }: Pick<PageProps<"/belajar/[part]">, "params">) {
  const component = findPartBySlug((await params).part);
  if (!component) notFound();

  const { role, howItWorks, checks } = PART_GUIDE[component];
  return (
    <article>
      <h1 className="text-3xl">{COMPONENT_LABELS[component]}</h1>
      <p className="mt-2 text-lg">{role}</p>

      <h2 className="mt-6 text-xl">Cara kerjanya</h2>
      <p className="mt-1">{howItWorks}</p>

      <h2 className="mt-6 text-xl">Yang diperiksa</h2>
      <ul className="mt-1 list-[square] space-y-1 pl-5 marker:text-muted">
        {checks.map((check) => (
          <li key={check}>{check}</li>
        ))}
      </ul>

      <h2 className="mt-6 text-xl">Saat membongkar</h2>
      <p className="mt-1">{describeRemoval(component)}</p>

      <p className="mt-6 text-muted">
        Penjelasan umum. Urutannya BELUM DIVERIFIKASI ke buku servis.
      </p>
      <Neighbours component={component} />
    </article>
  );
}

function describeRemoval(component: Component) {
  const blockers = findRemoveBlockers(component, new Set());
  return blockers.length === 0
    ? "Part ini dilepas paling awal."
    : `Lepas ${listLabels(blockers)} dulu, baru part ini bisa dilepas.`;
}

function Neighbours({ component }: { component: Component }) {
  const index = COMPONENTS.indexOf(component);
  const previous = COMPONENTS.at(index - 1);
  const next = COMPONENTS[(index + 1) % COMPONENTS.length];

  return (
    <nav aria-label="Part lain" className="mt-6 flex justify-between gap-4 border-t border-line pt-3">
      {[previous, next].map(
        (part, i) =>
          part && (
            <Link key={part} href={partPath(part)} scroll={false} className={i === 1 ? "text-right" : ""}>
              <span className="block text-muted">{i === 0 ? "Sebelumnya" : "Berikutnya"}</span>
              <span className="link">{COMPONENT_LABELS[part]}</span>
            </Link>
          ),
      )}
    </nav>
  );
}
