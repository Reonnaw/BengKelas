import type { Component } from "@/generated/prisma/enums";

type Point = [x: number, y: number, z: number];

/** Satu keadaan rem di layar. */
export type Frame = { removed: readonly Component[]; selected: Component | null };

export type Chapter = {
  title: string;
  text: string;
  frames: readonly Frame[];
  camera: { position: Point; target: Point };
  /** Ditulis di depan nama part yang sedang bergerak. */
  action?: string;
  showsTools?: boolean;
};

const REMOVAL_ORDER: readonly Component[] = [
  "PAD_PIN",
  "CALIPER_BOLTS",
  "CALIPER_BODY",
  "OUTER_PAD",
  "INNER_PAD",
];

const WHOLE: Frame = { removed: [], selected: null };
const APART: Frame = { removed: REMOVAL_ORDER, selected: null };
const REMOVING: readonly Frame[] = REMOVAL_ORDER.map((selected, i) => ({
  removed: REMOVAL_ORDER.slice(0, i + 1),
  selected,
}));
const INSTALLING: readonly Frame[] = REMOVAL_ORDER.map((selected, i) => ({
  removed: REMOVAL_ORDER.slice(0, i),
  selected,
})).reverse();

const FRONT: Chapter["camera"] = { position: [4, 2.4, 8.5], target: [0, 0, 0] };

/** Bab pertama dipakai bagian pembuka, jadi judul dan teksnya ditulis di halaman. */
export const OPENING: Pick<Chapter, "frames" | "camera"> = { frames: [WHOLE], camera: FRONT };

export const CHAPTERS: readonly Chapter[] = [
  {
    title: "Terima keluhan",
    text: "Pelanggan bilang, “Rem depan bunyi dan kurang pakem.” Penyebabnya harus kamu cari sendiri.",
    frames: [WHOLE],
    camera: { position: [5, 1.6, 5.2], target: [1, 0, 0] },
  },
  {
    title: "Bongkar sesuai urutan",
    text: "Lepas pin, baut, kaliper, lalu kampas. Langkah yang salah urutan ditolak dan mengurangi skor.",
    frames: REMOVING,
    action: "Dilepas",
    camera: FRONT,
  },
  {
    title: "Ukur",
    text: "Pilih jangka sorong atau mikrometer, lalu ukur kampas dan cakram. Bandingkan hasilnya dengan batas minimal.",
    frames: [APART],
    camera: { position: [1.6, 0.6, 9.4], target: [0.2, -0.3, 0] },
    showsTools: true,
  },
  {
    title: "Diagnosis dengan bukti",
    text: "Pilih kerusakannya, lalu tunjukkan hasil ukur yang membuktikannya. Tanpa bukti, diagnosis tidak bisa dikirim.",
    frames: [APART],
    camera: { position: [7, 1.4, 6], target: [0.4, 0, 0] },
  },
  {
    title: "Ganti, lalu pasang lagi",
    text: "Ganti part yang rusak saja. Pasang semuanya dengan urutan terbalik sampai rem utuh, lalu lihat skormu.",
    frames: [...INSTALLING, WHOLE],
    action: "Dipasang",
    camera: FRONT,
  },
];
