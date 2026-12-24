import type { SystemGuide } from "./types.ts";

export type GearboxPart =
  | "SHIFT_SHAFT"
  | "SHIFT_FORKS"
  | "SHIFT_DRUM"
  | "MAIN_SHAFT"
  | "COUNTER_SHAFT"
  | "SLIDING_GEARS"
  | "FREE_GEARS"
  | "BEARINGS";

// BELUM DIVERIFIKASI: penjelasan umum transmisi 4 kecepatan, belum dicek ke buku servis.
export const GEARBOX_GUIDE: SystemGuide<GearboxPart> = {
  id: "GEARBOX",
  label: "Transmisi",
  summary: "Mengubah perbandingan putaran mesin dan roda lewat pasangan gigi yang dipilih pedal.",
  working: {
    title: "Yang terjadi saat pedal gigi diinjak",
    steps: [
      "Poros pedal gigi menarik tromol pemindah satu langkah.",
      "Alur tromol yang berkelok menggeser garpu pemindah.",
      "Garpu mendorong gigi geser sampai tonjolannya masuk ke lubang satu gigi bebas.",
      "Gigi bebas itu terkunci ke porosnya. Pasangan lain tetap berputar tanpa meneruskan tenaga.",
      "Tenaga mengalir dari poros primer, lewat pasangan yang terkunci, ke poros sekunder dan gir depan.",
    ],
  },
  parts: {
    SHIFT_SHAFT: {
      label: "Poros pedal gigi",
      role: "Meneruskan injakan pedal ke tromol pemindah.",
      howItWorks:
        "Plat pencakar di ujungnya menarik satu pin tromol setiap kali pedal diinjak. Setelah itu per baliknya mengembalikan poros ke tengah.",
      checks: [
        "Alur ujung pedal yang rusak membuat pedal selip di porosnya.",
        "Per balik yang patah membuat pedal tidak kembali.",
        "Ganti sil porosnya kalau ada rembesan oli di dekat pedal.",
      ],
    },
    SHIFT_FORKS: {
      label: "Garpu pemindah",
      role: "Menggeser gigi geser di sepanjang porosnya.",
      howItWorks:
        "Pinnya berjalan di alur tromol, dan cakarnya duduk di leher gigi geser. Saat tromol berputar, garpu bergeser ke kiri atau ke kanan bersama giginya.",
      checks: [
        "Ukur tebal cakarnya, lalu bandingkan dengan batas minimal.",
        "Garpu yang bengkok membuat gigi meloncat keluar sendiri.",
      ],
    },
    SHIFT_DRUM: {
      label: "Tromol pemindah",
      role: "Mengatur gigi mana yang terpasang.",
      howItWorks:
        "Setiap posisi putarnya mewakili satu gigi. Bintang di ujungnya ditahan rol berpegas, jadi tromol selalu berhenti tepat di posisinya.",
      checks: [
        "Tepi alurnya harus tajam. Alur yang aus membuat gigi sulit masuk.",
        "Tromol harus berputar ringan di bantalannya.",
      ],
    },
    MAIN_SHAFT: {
      label: "Poros primer",
      role: "Menerima putaran dari kopling.",
      howItWorks:
        "Boss kopling terpasang di salah satu ujungnya. Gigi paling kecil menyatu dengan poros ini dan dipakai untuk gigi satu, saat motor butuh tenaga paling besar.",
      checks: [
        "Poros ini baru bisa dicapai setelah bak mesin dibelah.",
        "Ukur diameter poros di tempat gigi bebas berputar.",
        "Alurnya harus rata, tanpa takik.",
      ],
    },
    COUNTER_SHAFT: {
      label: "Poros sekunder",
      role: "Membawa putaran keluar dari mesin ke gir depan.",
      howItWorks:
        "Poros ini hanya berputar kalau salah satu gigi terkunci. Ujungnya menembus bak mesin sebelah kiri, tempat gir depan dipasang.",
      checks: [
        "Rembesan oli di belakang gir depan berasal dari sil poros ini.",
        "Pastikan ring dan plat pengunci kembali ke urutan semula.",
      ],
    },
    SLIDING_GEARS: {
      label: "Gigi geser",
      role: "Mengunci gigi bebas di sebelahnya ke poros.",
      howItWorks:
        "Lubangnya beralur, jadi selalu berputar bersama poros tetapi bisa bergeser. Tonjolan di sisinya masuk ke lubang gigi bebas dan membuat keduanya berputar bersama.",
      checks: [
        "Sudut tonjolan yang membulat membuat gigi meloncat saat gas dibuka.",
        "Gigi harus bergeser lancar di alur porosnya.",
      ],
    },
    FREE_GEARS: {
      label: "Gigi bebas",
      role: "Pasangan gigi yang menunggu dikunci.",
      howItWorks:
        "Semuanya selalu bertautan dengan gigi di poros sebelah, tetapi berputar bebas di porosnya sendiri. Model ini punya 4 kecepatan. Motor sport biasanya 5 atau 6, dengan cara kerja yang sama.",
      checks: [
        "Lihat permukaan giginya. Bopeng kecil berarti gigi mulai aus.",
        "Lubang pengunci yang lonjong harus diganti bersama gigi gesernya.",
      ],
    },
    BEARINGS: {
      label: "Bantalan poros",
      role: "Menyangga kedua poros supaya berputar ringan.",
      howItWorks:
        "Bola-bola baja menggelinding di antara dua ring. Bantalannya duduk rapat di bak mesin dan dilumasi oli mesin.",
      checks: [
        "Putar dengan jari. Bantalan yang kasar atau berbunyi harus diganti.",
        "Dengung yang makin keras mengikuti kecepatan sering berasal dari bantalan.",
      ],
    },
  },
  removedAfter: {
    SHIFT_SHAFT: [],
    SHIFT_FORKS: ["SHIFT_SHAFT"],
    SHIFT_DRUM: ["SHIFT_FORKS"],
    MAIN_SHAFT: ["SHIFT_FORKS"],
    COUNTER_SHAFT: ["SHIFT_FORKS"],
    SLIDING_GEARS: ["MAIN_SHAFT", "COUNTER_SHAFT"],
    FREE_GEARS: ["MAIN_SHAFT", "COUNTER_SHAFT"],
    BEARINGS: ["MAIN_SHAFT", "COUNTER_SHAFT"],
  },
};
