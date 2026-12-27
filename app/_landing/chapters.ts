import type { Component } from "@/generated/prisma/enums";
import type { SystemId } from "@/lib/guide/types";

type Point = [x: number, y: number, z: number];

/** Satu keadaan di layar. Satuan jaraknya mengikuti model rem, dan titik nolnya di tengah cakram. */
export type Scene = {
  removed: readonly Component[];
  /** Part rem yang sedang dilepas, diperiksa, atau dipasang. */
  selected: Component | null;
  /** Sistem yang menyala di motor tembus pandang. */
  system: SystemId | null;
  motor: "solid" | "ghost" | "hidden";
  camera: { position: Point; target: Point };
  showsTools: boolean;
};

export type Chapter = {
  title: string;
  text: string;
  /** Panjang guliran bab ini, ditulis sebagai kelas Tailwind. */
  length: string;
  scenes: readonly Scene[];
  /** Isi di bawah teksnya. */
  detail: "complaints" | "steps" | "scale" | "findings" | "systems";
};

const REMOVAL_ORDER: readonly Component[] = [
  "PAD_PIN",
  "CALIPER_BOLTS",
  "CALIPER_BODY",
  "OUTER_PAD",
  "INNER_PAD",
];

const CHECK_ORDER: readonly Component[] = [
  "INNER_PAD",
  "OUTER_PAD",
  "DISC",
  "CALIPER_BODY",
  "PISTON",
  "PISTON_SEAL",
];

const BRAKE: Scene = {
  removed: [],
  selected: null,
  system: null,
  motor: "hidden",
  camera: { position: [4, 2.4, 8.5], target: [0, 0, 0] },
  showsTools: false,
};

const XRAY: Scene = { ...BRAKE, motor: "ghost" };

/** Bagian pembuka. Judul dan teksnya ditulis di halaman. */
export const OPENING: Pick<Chapter, "scenes"> = {
  scenes: [
    { ...BRAKE, motor: "solid", camera: { position: [-16.5, 9.4, 39], target: [10, 4.3, -2] } },
  ],
};

const SHORT = "min-h-[80dvh] lg:min-h-[95dvh]";

export const CHAPTERS: readonly Chapter[] = [
  {
    title: "Terima keluhan",
    text: "Tiap motor datang dengan keluhan pemiliknya. Penyebabnya harus kamu cari sendiri.",
    length: SHORT,
    scenes: [{ ...XRAY, camera: { position: [-3.5, 1.5, 9], target: [0.4, 0, 0] } }],
    detail: "complaints",
  },
  {
    title: "Bongkar sesuai urutan",
    text: "Lepas pin, baut, kaliper, lalu kampas. Langkah yang salah urutan ditolak dan mengurangi skor.",
    length: "min-h-[140dvh] lg:min-h-[180dvh]",
    scenes: REMOVAL_ORDER.map((selected, i) => ({
      ...BRAKE,
      removed: REMOVAL_ORDER.slice(0, i + 1),
      selected,
    })),
    detail: "steps",
  },
  {
    title: "Ukur",
    text: "Pilih jangka sorong atau mikrometer, lalu baca sendiri skalanya. Bandingkan hasilnya dengan batas minimal.",
    length: SHORT,
    scenes: [
      {
        ...BRAKE,
        removed: REMOVAL_ORDER,
        camera: { position: [1.8, 0.8, 10.6], target: [0.2, -0.2, 0] },
        showsTools: true,
      },
    ],
    detail: "scale",
  },
  {
    title: "Diagnosis dengan bukti",
    text: "Pilih kerusakannya, lalu tunjukkan temuan yang membuktikannya. Tanpa bukti, diagnosis tidak bisa dikirim.",
    length: "min-h-[140dvh] lg:min-h-[180dvh]",
    scenes: CHECK_ORDER.map((selected) => ({
      ...BRAKE,
      removed: [...REMOVAL_ORDER, "PISTON", "PISTON_SEAL"],
      selected,
      camera: { position: [8.2, 1.3, 7], target: [0.4, -0.3, 0] },
    })),
    detail: "findings",
  },
  {
    title: "Ganti, lalu pasang lagi",
    text: "Ganti part yang rusak saja. Pasang semuanya dengan urutan terbalik sampai rem utuh, lalu lihat skormu.",
    length: "min-h-[150dvh] lg:min-h-[190dvh]",
    scenes: [
      ...REMOVAL_ORDER.map((selected, i) => ({
        ...BRAKE,
        removed: REMOVAL_ORDER.slice(0, i),
        selected,
      })).reverse(),
      BRAKE,
    ],
    detail: "steps",
  },
  {
    title: "Lihat isi motornya",
    text: "Pilih satu sistem, lalu baca fungsi dan cara kerja tiap part-nya. Bisa dibuka tanpa akun.",
    length: "min-h-[240dvh] lg:min-h-[280dvh]",
    scenes: [
      { ...XRAY, system: "DISC_BRAKE", camera: { position: [-15, 8, 40], target: [11.5, 3.6, -1] } },
      { ...XRAY, system: "DRUM_BRAKE", camera: { position: [38, 9, 37], target: [11.5, 3.6, -1] } },
      { ...XRAY, system: "CVT", camera: { position: [17, 4, 47], target: [11.5, 3.6, -1] } },
      { ...XRAY, system: "ENGINE", camera: { position: [-4, 3, 45], target: [11.5, 3.6, -1] } },
    ],
    detail: "systems",
  },
];

/** Semua adegan dari atas ke bawah halaman. */
export const SCENES: readonly Scene[] = [OPENING, ...CHAPTERS].flatMap(({ scenes }) => scenes);
