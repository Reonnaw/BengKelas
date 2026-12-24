import type { Component } from "../../generated/prisma/enums.ts";
import { COMPONENT_LABELS, COMPONENTS, findRemoveBlockers } from "../brake.ts";
import type { SystemGuide } from "./types.ts";

// BELUM DIVERIFIKASI: penjelasan umum rem cakram satu piston, belum dicek ke buku servis.
export const DISC_BRAKE_GUIDE: SystemGuide<Component> = {
  id: "DISC_BRAKE",
  label: "Rem cakram",
  summary: "Mengerem roda depan dengan menjepit piringan logam memakai tekanan minyak rem.",
  working: {
    title: "Yang terjadi saat tuas rem ditekan",
    steps: [
      "Minyak rem dari tuas masuk ke bodi kaliper.",
      "Minyak mendorong piston keluar.",
      "Piston menekan kampas luar ke cakram.",
      "Bodi kaliper bergeser dan menarik kampas dalam.",
      "Cakram terjepit dari dua sisi, lalu roda melambat.",
    ],
  },
  parts: {
    PAD_PIN: {
      label: COMPONENT_LABELS.PAD_PIN,
      role: "Menahan kedua kampas supaya tetap di tempatnya di dalam kaliper.",
      howItWorks:
        "Pin menembus lubang di kedua kampas. Saat rem ditekan, kampas bergeser sepanjang pin ini ke arah cakram.",
      checks: [
        "Pin berkarat atau beralur membuat kampas seret.",
        "Ulir yang rusak membuat pin tidak bisa dikencangkan.",
      ],
    },
    CALIPER_BOLTS: {
      label: COMPONENT_LABELS.CALIPER_BOLTS,
      role: "Mengikat kaliper ke dudukannya di garpu depan.",
      howItWorks:
        "Saat mengerem, cakram ikut menyeret kaliper. Kedua baut ini yang menahannya. Kencangkan dengan kunci momen sesuai angka di buku servis.",
      checks: [
        "Baut longgar membuat kaliper bergeser dan rem bergetar.",
        "Periksa ulir sebelum baut dipasang lagi.",
      ],
    },
    CALIPER_BODY: {
      label: COMPONENT_LABELS.CALIPER_BODY,
      role: "Rumah piston dan saluran minyak rem. Bodi ini mengapit cakram dari dua sisi.",
      howItWorks:
        "Piston hanya ada di satu sisi. Setelah piston menekan kampas luar, bodi bergeser dan menarik kampas dalam sampai cakram terjepit dari dua sisi.",
      checks: [
        "Bekas minyak rem di bodi berarti ada kebocoran.",
        "Bodi harus bisa digeser dengan tangan. Kalau seret, kampas aus sebelah.",
        "Karet pelindung yang sobek membuat air dan debu masuk.",
      ],
    },
    OUTER_PAD: {
      label: COMPONENT_LABELS.OUTER_PAD,
      role: "Menjepit cakram dari sisi piston.",
      howItWorks:
        "Piston mendorong pelat besi di punggung kampas. Bahan geseknya lalu menekan cakram, dan gesekan itu yang memperlambat roda.",
      checks: [
        "Ukur tebalnya, lalu bandingkan dengan batas minimal.",
        "Alur di tengah kampas yang hampir hilang berarti kampas sudah tipis.",
        "Bahan gesek yang kena minyak rem atau oli harus diganti.",
      ],
    },
    INNER_PAD: {
      label: COMPONENT_LABELS.INNER_PAD,
      role: "Menjepit cakram dari sisi roda, berhadapan dengan kampas luar.",
      howItWorks:
        "Kampas ini tidak disentuh piston. Bodi kaliper yang bergeser menariknya sampai menempel ke cakram.",
      checks: [
        "Ukur tebalnya, lalu bandingkan dengan batas minimal.",
        "Kalau tebalnya jauh berbeda dari kampas luar, periksa geseran bodi kaliper.",
        "Kampas diganti sepasang, bukan satu sisi saja.",
      ],
    },
    PISTON: {
      label: COMPONENT_LABELS.PISTON,
      role: "Mengubah tekanan minyak rem menjadi dorongan ke kampas.",
      howItWorks:
        "Saat tuas ditekan, minyak rem mendorong piston keluar dari bodi kaliper. Saat tuas dilepas, piston mundur sedikit sehingga kampas tidak terus menempel.",
      checks: [
        "Tekan piston setelah kampas dilepas. Piston yang sehat bergerak lancar.",
        "Karat atau goresan di dinding piston bisa merusak seal.",
        "Piston yang macet membuat rem menempel terus atau kurang pakem.",
      ],
    },
    PISTON_SEAL: {
      label: COMPONENT_LABELS.PISTON_SEAL,
      role: "Menahan minyak rem supaya tidak bocor lewat celah piston.",
      howItWorks:
        "Seal ikut melentur saat piston maju. Waktu tuas dilepas, seal kembali ke bentuk semula dan menarik piston mundur. Ring di sebelahnya menahan debu.",
      checks: [
        "Tekan seal dengan jari. Seal yang keras, retak, atau sobek harus diganti.",
        "Rembesan minyak rem di sekitar piston adalah tanda seal bocor.",
      ],
    },
    DISC: {
      label: COMPONENT_LABELS.DISC,
      role: "Piringan yang berputar bersama roda dan dijepit kampas saat mengerem.",
      howItWorks:
        "Gesekan kampas memperlambat cakram, dan roda ikut melambat. Lubang-lubangnya membantu membuang panas, air, dan debu.",
      checks: [
        "Ukur tebalnya di bagian yang bergesekan dengan kampas.",
        "Alur yang dalam membuat kampas baru cepat habis.",
        "Cakram yang bengkok membuat tuas rem berdenyut.",
      ],
    },
  },
  // Urutannya sama dengan ruang praktik, jadi diambil dari sana.
  removedAfter: Object.fromEntries(
    COMPONENTS.map((component) => [component, findRemoveBlockers(component, new Set())]),
  ) as Record<Component, Component[]>,
};
