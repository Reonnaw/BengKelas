import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { MAX_SCORE, type Score, SCORE_LABELS } from "@/lib/scoring";
import { Story } from "./_landing/story";

export default function LandingPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <Story title="Bongkar motor tanpa antre alat praktik">
          <p className="max-w-prose text-pretty sm:text-lg">
            Latihan servis rem cakram dan belajar part motor matic dalam 3D, langsung di HP. Untuk
            siswa SMK jurusan sepeda motor.
          </p>
          <div className="mt-4 flex flex-col items-start gap-1">
            <Link href="/masuk" className="btn btn-primary">
              Masuk dan mulai kasus
            </Link>
            <Link href="/belajar" className="link inline-flex min-h-11 items-center">
              Pelajari part dulu
            </Link>
          </div>
        </Story>
        <ScoreRules />
        <Closing />
      </main>
    </>
  );
}

const SCORE_RULES: Record<keyof Score, string> = {
  diagnosis: "Kerusakan yang kamu pilih, dan hasil ukur yang kamu jadikan bukti.",
  order: "Bongkar dan pasang sesuai urutan. Setiap langkah yang ditolak mengurangi 5 poin.",
  measurement: "Alat ukur yang kamu pakai untuk tiap komponen.",
  parts: "Part rusak diganti, part yang masih bagus dibiarkan.",
};

const ASPECTS = Object.keys(SCORE_RULES) as (keyof Score)[];

function ScoreRules() {
  return (
    <section className="mx-auto max-w-6xl px-4 pt-16 pb-20 sm:px-6 lg:pt-28 lg:pb-32">
      <h2 className="max-w-2xl text-3xl sm:text-4xl">Skor penuh 100, dihitung dari cara kerjamu</h2>
      <dl className="mt-8 border-t border-ink">
        {ASPECTS.map((aspect) => (
          <div
            key={aspect}
            className="grid grid-cols-[4.5rem_1fr] items-baseline gap-x-4 border-b border-line py-4 sm:grid-cols-[7rem_14rem_1fr]"
          >
            <dd className="row-span-2 font-heading text-5xl font-semibold tabular-nums sm:row-span-1 sm:text-6xl">
              {MAX_SCORE[aspect]}
            </dd>
            <dt className="font-heading text-xl font-semibold sm:text-2xl">{SCORE_LABELS[aspect]}</dt>
            <dd className="text-muted sm:text-lg">{SCORE_RULES[aspect]}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Closing() {
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:py-16">
        <div>
          <p className="font-heading text-3xl font-semibold">Sudah dapat akun dari guru?</p>
          <Link href="/masuk" className="btn mt-5 border-white bg-white text-ink hover:bg-panel focus-visible:outline-white">
            Masuk dan mulai kasus
          </Link>
        </div>
        <p className="max-w-sm">
          Ukuran rem dan urutan servis di BengKelas BELUM DIVERIFIKASI ke buku servis. Pakai untuk
          latihan, bukan acuan servis motor sungguhan.
        </p>
      </div>
    </footer>
  );
}
