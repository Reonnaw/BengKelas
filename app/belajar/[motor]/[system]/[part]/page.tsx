import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { describeRemoval, findMotorSystem, findPart, partPath, systemPath, toSlug } from "@/lib/guide";
import type { MotorGuide, SystemGuide } from "@/lib/guide/types";

type PartPageProps = PageProps<"/belajar/[motor]/[system]/[part]">;

export function generateStaticParams({ params }: { params: { motor: string; system: string } }) {
  const found = findMotorSystem(params);
  return found ? Object.values(found.system.parts).map(({ label }) => ({ part: toSlug(label) })) : [];
}

async function readParams(params: PartPageProps["params"]) {
  const slugs = await params;
  const found = findMotorSystem(slugs);
  const part = found && findPart(found.system, slugs.part);
  return part ? { ...found, part } : null;
}

export async function generateMetadata({ params }: PartPageProps): Promise<Metadata> {
  const found = await readParams(params);
  if (!found) return {};
  const { label, role } = found.system.parts[found.part];
  return { title: `${label}, ${found.system.label}`, description: role };
}

export default function PartPage({ params }: PartPageProps) {
  return (
    <Suspense fallback={<p role="status">Memuat penjelasan part...</p>}>
      <PartArticle params={params} />
    </Suspense>
  );
}

async function PartArticle({ params }: Pick<PartPageProps, "params">) {
  const found = await readParams(params);
  if (!found) notFound();

  const { motor, system, part } = found;
  const { label, role, howItWorks, checks } = system.parts[part];
  return (
    <article>
      <h1 className="text-3xl">{label}</h1>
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
      <p className="mt-1">{describeRemoval(system, part)}</p>

      <p className="mt-6 text-muted">
        Penjelasan umum. Isi dan urutannya BELUM DIVERIFIKASI ke buku servis.
      </p>
      <Neighbours motor={motor} system={system} part={part} />
      <Link href={`${systemPath(motor, system)}#kuis`} className="link mt-3 inline-flex min-h-11 items-center">
        Uji ingatanmu tentang {system.label.toLowerCase()}
      </Link>
    </article>
  );
}

type NeighboursProps = { motor: MotorGuide; system: SystemGuide; part: string };

function Neighbours({ motor, system, part }: NeighboursProps) {
  const parts = Object.keys(system.parts);
  const index = parts.indexOf(part);
  const links = [
    { caption: "Sebelumnya", target: parts.at(index - 1) ?? part, align: "" },
    { caption: "Berikutnya", target: parts[(index + 1) % parts.length], align: "text-right" },
  ];

  return (
    <nav aria-label="Part lain" className="mt-6 flex justify-between gap-4 border-t border-line pt-3">
      {links.map(({ caption, target, align }) => (
        <Link key={caption} href={partPath(motor, system, target)} scroll={false} className={align}>
          <span className="block text-muted">{caption}</span>
          <span className="link">{system.parts[target].label}</span>
        </Link>
      ))}
    </nav>
  );
}
