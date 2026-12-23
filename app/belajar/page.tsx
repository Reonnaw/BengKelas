import type { Metadata } from "next";
import Link from "next/link";
import { partPath } from "@/lib/part-guide";

export const metadata: Metadata = {
  title: "Belajar part rem cakram",
  description: "Fungsi, cara kerja, dan pemeriksaan delapan part rem cakram sepeda motor.",
};

export default function LearnPage() {
  return (
    <>
      <h1 className="text-3xl">Belajar part rem</h1>
      <p className="mt-3">Ketuk part di rem 3D, atau pilih namanya dari daftar.</p>
      <h2 className="mt-8 text-xl">Yang terjadi saat tuas rem ditekan</h2>
      <ol className="mt-3 list-decimal space-y-2 pl-5 marker:font-semibold">
        <li>Minyak rem dari tuas masuk ke bodi kaliper.</li>
        <li>Minyak mendorong piston keluar.</li>
        <li>Piston menekan kampas luar ke cakram.</li>
        <li>Bodi kaliper bergeser dan menarik kampas dalam.</li>
        <li>Cakram terjepit dari dua sisi, lalu roda melambat.</li>
      </ol>
      <Link href={partPath("PAD_PIN")} className="btn btn-primary mt-8">
        Mulai dari pin kampas
      </Link>
    </>
  );
}
