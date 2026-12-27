import Link from "next/link";
import { MotorImage } from "@/components/motor-image";
import { SiteHeader } from "@/components/site-header";
import { MOTORS, motorPath } from "@/lib/guide";
import { MAX_SCORE, type Score, SCORE_LABELS } from "@/lib/scoring";
import { LogoMeaning } from "./_landing/logo-meaning";
import { ScoreRuler } from "./_landing/score-ruler";
import { Story } from "./_landing/story";

export default function LandingPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <Story title="Bongkar motor tanpa antre alat praktik">
          <p className="max-w-prose text-pretty sm:text-lg">
            Latihan servis rem cakram dan belajar part motor matic, manual, dan kopling dalam 3D,
            langsung di HP. Untuk siswa SMK jurusan sepeda motor.
          </p>
          <Link href="/masuk" className="btn btn-primary mt-4">
            Masuk dan mulai kasus
          </Link>
          <MotorLinks />
        </Story>
        <ScoreRules />
        <Closing />
      </main>
    </>
  );
}

function MotorLinks() {
  return (
    <>
      <p className="mt-5">Belum punya akun? Pelajari part-nya dulu.</p>
      <ul className="mt-1 grid grid-cols-3 gap-3">
        {Object.values(MOTORS).map((motor) => (
          <li key={motor.id}>
            <Link href={motorPath(motor)} className="group block">
              <MotorImage motorId={motor.id} sizes="8rem" className="h-auto w-full" />
              <span className="font-semibold underline decoration-1 underline-offset-4 group-hover:decoration-active group-hover:decoration-4">
                {motor.label}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

const SCORE_RULES: Record<keyof Score, string> = {
  diagnosis: "Kerusakan yang kamu pilih, dan temuan yang kamu jadikan bukti.",
  order: "Bongkar dan pasang sesuai urutan. Setiap langkah yang ditolak mengurangi 5 poin.",
  measurement: "Alat ukur yang kamu pakai untuk tiap komponen, dan angka yang kamu baca di skalanya.",
  parts: "Part rusak diganti, part yang masih bagus dibiarkan.",
};

const SCORE_ROWS = (Object.keys(SCORE_RULES) as (keyof Score)[]).map((aspect) => ({
  label: SCORE_LABELS[aspect],
  rule: SCORE_RULES[aspect],
  points: MAX_SCORE[aspect],
}));

function ScoreRules() {
  return (
    <section className="mx-auto max-w-6xl px-4 pt-16 pb-16 sm:px-6 lg:grid lg:grid-cols-[1fr_38rem] lg:gap-16 lg:pt-28 lg:pb-32">
      <div className="lg:sticky lg:top-[30dvh] lg:self-start">
        <h2 className="text-4xl leading-tight sm:text-5xl">Cara kerjamu diukur dari 0 sampai 100</h2>
        <p className="mt-4 max-w-prose text-lg leading-snug">
          Setiap langkah dicatat. Skornya dihitung dari empat hal, dan rinciannya bisa kamu baca di
          halaman hasil. Gurumu bisa memutar ulang langkah itu untuk melihat di mana kamu kesulitan.
        </p>
      </div>
      <ScoreRuler rows={SCORE_ROWS} />
    </section>
  );
}

function Closing() {
  return (
    <footer className="bg-ink text-white">
      <LogoMeaning />
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 pb-14 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:pb-20">
        <div>
          <p className="font-heading text-3xl font-semibold sm:text-4xl">Sudah dapat akun dari guru?</p>
          <Link
            href="/masuk"
            className="btn mt-5 border-white bg-white text-ink hover:bg-panel focus-visible:outline-white"
          >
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
