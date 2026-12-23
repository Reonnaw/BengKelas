import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { findSystem, partPath } from "@/lib/guide";

export async function generateMetadata({ params }: PageProps<"/belajar/[system]">): Promise<Metadata> {
  const system = findSystem((await params).system);
  return system ? { title: `Belajar ${system.label}`, description: system.summary } : {};
}

export default function SystemPage({ params }: PageProps<"/belajar/[system]">) {
  return (
    <Suspense fallback={<p role="status">Memuat penjelasan sistem...</p>}>
      <SystemArticle params={params} />
    </Suspense>
  );
}

async function SystemArticle({ params }: Pick<PageProps<"/belajar/[system]">, "params">) {
  const system = findSystem((await params).system);
  if (!system) notFound();

  const [firstPart] = Object.keys(system.parts);
  return (
    <article>
      <h1 className="text-3xl">{system.label}</h1>
      <p className="mt-2 text-lg">{system.summary}</p>

      <h2 className="mt-6 text-xl">{system.working.title}</h2>
      <ol className="mt-2 list-decimal space-y-2 pl-5 marker:font-semibold">
        {system.working.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>

      <Link href={partPath(system, firstPart)} scroll={false} className="btn btn-primary mt-8">
        Mulai dari {system.parts[firstPart].label.toLowerCase()}
      </Link>
      <p className="mt-6 text-muted">Penjelasan umum. BELUM DIVERIFIKASI ke buku servis.</p>
    </article>
  );
}
