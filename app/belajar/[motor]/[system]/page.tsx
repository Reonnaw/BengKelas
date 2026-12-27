import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { findMotorSystem, partPath } from "@/lib/guide";
import { Quiz } from "./quiz";

type SystemPageProps = PageProps<"/belajar/[motor]/[system]">;

export async function generateMetadata({ params }: SystemPageProps): Promise<Metadata> {
  const found = findMotorSystem(await params);
  if (!found) return {};
  const { motor, system } = found;
  return { title: `Belajar ${system.label}, ${motor.label}`, description: system.summary };
}

export default function SystemPage({ params }: SystemPageProps) {
  return (
    <Suspense fallback={<p role="status">Memuat penjelasan sistem...</p>}>
      <SystemArticle params={params} />
    </Suspense>
  );
}

async function SystemArticle({ params }: Pick<SystemPageProps, "params">) {
  const found = findMotorSystem(await params);
  if (!found) notFound();

  const { motor, system } = found;
  const [firstPart] = Object.keys(system.parts);
  const quizParts = Object.fromEntries(
    Object.entries(system.parts).map(([part, { label, role }]) => [
      part,
      { label, role, path: partPath(motor, system, part) },
    ]),
  );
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

      <Link href={partPath(motor, system, firstPart)} scroll={false} className="btn btn-primary mt-8">
        Mulai dari {system.parts[firstPart].label.toLowerCase()}
      </Link>

      <section id="kuis" className="mt-8 border-t border-line pt-5">
        <h2 className="text-xl">Uji ingatanmu</h2>
        <Quiz parts={quizParts} />
      </section>
      <p className="mt-6 text-muted">Penjelasan umum. BELUM DIVERIFIKASI ke buku servis.</p>
    </article>
  );
}
