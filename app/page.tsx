import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { COMPONENTS } from "@/lib/brake";
import { partPath } from "@/lib/guide";
import { DISC_BRAKE_GUIDE } from "@/lib/guide/disc-brake";
import { MAX_SCORE, type Score, SCORE_LABELS } from "@/lib/scoring";
import { Story } from "./_landing/story";

export default function LandingPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <Story>
          <h1 className="text-4xl leading-[1.05] sm:text-5xl lg:text-6xl">
            Bongkar rem tanpa antre alat praktik
          </h1>
          <p className="mt-4 max-w-prose text-lg">
            BengKelas adalah tempat latihan servis rem cakram untuk siswa SMK jurusan sepeda motor.
            Remnya 3D dan bisa dikerjakan di HP.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href="/masuk" className="btn btn-primary">
              Masuk dan mulai kasus
            </Link>
            <Link href="/belajar" className="link inline-flex min-h-11 items-center">
              Pelajari part dulu
            </Link>
          </div>
        </Story>
        <ScoreRules />
        <PartIndex />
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

function PartIndex() {
  return (
    <section className="border-t border-line">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:grid lg:grid-cols-[1fr_1.6fr] lg:gap-16 lg:py-28">
        <div className="lg:sticky lg:top-12 lg:self-start">
          <h2 className="text-3xl sm:text-4xl">Kenali dulu part-nya</h2>
          <p className="mt-3 max-w-prose">
            Baca fungsi, cara kerja, dan yang harus diperiksa di setiap part. Halaman ini bisa dibuka
            tanpa akun.
          </p>
        </div>
        <ul className="mt-8 border-t border-line lg:mt-0">
          {COMPONENTS.map((component) => (
            <li key={component} className="border-b border-line">
              <Link href={partPath(DISC_BRAKE_GUIDE, component)} className="group block py-4">
                <span className="font-heading text-2xl font-semibold decoration-active decoration-4 underline-offset-4 group-hover:underline">
                  {DISC_BRAKE_GUIDE.parts[component].label}
                </span>
                <span className="mt-1 block text-muted">{DISC_BRAKE_GUIDE.parts[component].role}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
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
