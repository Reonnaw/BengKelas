import type { Metadata } from "next";
import { SystemPicker } from "./system-picker";

export const metadata: Metadata = {
  title: "Belajar part motor matic",
  description: "Fungsi, cara kerja, dan pemeriksaan part rem cakram, rem tromol, CVT, dan mesin motor matic.",
};

export default function LearnPage() {
  return (
    <>
      <div className="px-4 pt-6 pb-5 sm:px-6 lg:pt-8">
        <h1 className="text-3xl">Belajar part motor matic</h1>
        <p className="mt-2">Pilih sistem yang mau kamu pelajari. Ketuk di motornya, atau pilih dari daftar.</p>
      </div>
      <SystemPicker />
    </>
  );
}
