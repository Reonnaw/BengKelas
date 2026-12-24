import type { SystemGuide } from "./types.ts";

export type ChainDrivePart =
  | "ADJUSTER"
  | "COVER"
  | "CHAIN"
  | "FRONT_SPROCKET"
  | "REAR_SPROCKET"
  | "CARRIER"
  | "DAMPERS";

// BELUM DIVERIFIKASI: penjelasan umum rantai roda motor, belum dicek ke buku servis.
export const CHAIN_DRIVE_GUIDE: SystemGuide<ChainDrivePart> = {
  id: "CHAIN_DRIVE",
  label: "Rantai dan gir",
  summary: "Membawa putaran dari transmisi ke roda belakang.",
  working: {
    title: "Dari transmisi sampai ke roda",
    steps: [
      "Poros sekunder transmisi memutar gir depan.",
      "Gigi gir menarik rantai satu mata demi satu mata.",
      "Rantai memutar gir belakang yang giginya lebih banyak. Putarannya jadi lebih pelan, tenaganya lebih kuat.",
      "Karet tromol meredam hentakan, lalu roda belakang ikut berputar.",
    ],
  },
  parts: {
    ADJUSTER: {
      label: "Penyetel rantai",
      role: "Menggeser as roda belakang untuk mengatur kekencangan rantai.",
      howItWorks:
        "Mur penyetel menarik as roda ke belakang, jadi rantai makin kencang. Ada satu penyetel di tiap sisi lengan ayun, lengkap dengan garis tandanya.",
      checks: [
        "Kendurkan mur as roda dulu, baru putar penyetelnya.",
        "Kedua sisi harus berhenti di garis yang sama supaya roda lurus.",
        "Ukur jarak main rantai di tengah bentangannya, lalu cocokkan dengan buku servis.",
      ],
    },
    COVER: {
      label: "Tutup gir depan",
      role: "Melindungi kaki dari gir yang berputar dan menahan kotoran dari luar.",
      howItWorks: "Tutup ini dibaut di sisi kiri mesin, tepat di luar gir depan.",
      checks: [
        "Bersihkan tanah dan kerak pelumas di baliknya.",
        "Pastikan semua bautnya terpasang dan tutupnya tidak menyentuh rantai.",
      ],
    },
    CHAIN: {
      label: "Rantai",
      role: "Menghubungkan gir depan dan gir belakang.",
      howItWorks:
        "Rol di setiap mata rantai duduk di sela gigi gir. Kedua ujungnya disatukan mata penyambung, yang ditahan klip kecil di sisi luar.",
      checks: [
        "Tarik rantai menjauh dari gir belakang. Kalau sela giginya kelihatan, rantai sudah mulur.",
        "Bersihkan, lalu lumasi sisi dalamnya dengan pelumas rantai.",
        "Ujung klip yang tertutup harus menghadap arah putaran rantai.",
      ],
    },
    FRONT_SPROCKET: {
      label: "Gir depan",
      role: "Menarik rantai dengan putaran dari transmisi.",
      howItWorks:
        "Gir ini duduk di alur poros sekunder dan ditahan plat pengunci. Giginya sedikit, jadi setiap gigi bekerja lebih sering dan lebih cepat aus daripada gir belakang.",
      checks: [
        "Gigi yang runcing seperti sirip hiu harus diganti.",
        "Ganti bersama rantai dan gir belakang supaya ausnya rata.",
      ],
    },
    REAR_SPROCKET: {
      label: "Gir belakang",
      role: "Menerima tarikan rantai dan memutar roda.",
      howItWorks:
        "Makin banyak gigi gir belakang, makin ringan tarikan motor, tetapi makin tinggi putaran mesin di kecepatan yang sama.",
      checks: [
        "Lihat giginya dari samping. Gigi yang condong ke satu arah berarti sudah aus.",
        "Kencangkan mur pengikatnya secara menyilang.",
      ],
    },
    CARRIER: {
      label: "Dudukan gir",
      role: "Memegang gir belakang dan meneruskan putarannya ke karet tromol.",
      howItWorks:
        "Sirip di punggungnya masuk ke sela karet tromol. Dudukan ini punya bantalan sendiri, jadi bisa bergerak sedikit terhadap tromol.",
      checks: [
        "Goyangkan gir dengan tangan. Kalau oblak, periksa bantalannya.",
        "Baut tanam yang kendur membuat gir goyang.",
      ],
    },
    DAMPERS: {
      label: "Karet tromol",
      role: "Meredam hentakan saat gas dibuka atau ditutup.",
      howItWorks:
        "Karet ini terjepit di antara sirip dudukan gir dan tromol. Saat gas dibuka mendadak, karet tertekan dulu sebelum roda ikut berputar.",
      checks: [
        "Masukkan gigi, lalu gerakkan roda maju mundur. Gerak bebas yang besar berarti karetnya kempis.",
        "Ganti semuanya sekaligus supaya tekanannya rata.",
      ],
    },
  },
  removedAfter: {
    ADJUSTER: [],
    COVER: [],
    CHAIN: ["ADJUSTER", "COVER"],
    FRONT_SPROCKET: ["CHAIN"],
    REAR_SPROCKET: ["CHAIN"],
    CARRIER: ["REAR_SPROCKET"],
    DAMPERS: ["CARRIER"],
  },
};
