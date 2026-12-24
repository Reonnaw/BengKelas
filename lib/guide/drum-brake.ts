import type { SystemGuide } from "./types.ts";

export type DrumBrakePart =
  | "ADJUSTER"
  | "DRUM"
  | "RETURN_SPRINGS"
  | "SHOES"
  | "BRAKE_ARM"
  | "WEAR_INDICATOR"
  | "CAM"
  | "BRAKE_PANEL";

// BELUM DIVERIFIKASI: penjelasan umum rem tromol satu nok, belum dicek ke buku servis.
export const DRUM_BRAKE_GUIDE: SystemGuide<DrumBrakePart> = {
  id: "DRUM_BRAKE",
  label: "Rem tromol",
  summary: "Mengerem roda belakang dengan mendorong kampas ke dinding dalam tromol.",
  working: {
    title: "Yang terjadi saat tuas rem belakang ditekan",
    steps: [
      "Kabel rem menarik lengan rem.",
      "Lengan rem memutar nok.",
      "Nok mendorong kedua sepatu rem ke luar.",
      "Kampas menekan dinding dalam tromol, lalu roda melambat.",
      "Saat tuas dilepas, per menarik sepatu rem kembali.",
    ],
  },
  parts: {
    ADJUSTER: {
      label: "Mur penyetel",
      role: "Mengatur jarak main bebas tuas rem belakang.",
      howItWorks:
        "Mur ini ada di ujung kabel rem. Kalau diputar masuk, kabel menarik lengan rem lebih awal, jadi jarak main tuasnya berkurang.",
      checks: [
        "Ukur jarak main tuas setelah mur disetel.",
        "Putar roda dengan tangan. Kalau berat, setelannya terlalu rapat.",
        "Ulir yang berkarat membuat mur macet.",
      ],
    },
    DRUM: {
      label: "Tromol",
      role: "Mangkuk logam yang berputar bersama roda dan digesek kampas dari dalam.",
      howItWorks:
        "Gesekan kampas di dinding dalam memperlambat tromol, dan roda ikut melambat. Di motor matic, tromol menyatu dengan pelek belakang, jadi ikut lepas bersama roda. Di motor berantai, tromol juga memegang gir belakang.",
      checks: [
        "Ukur diameter dalamnya, lalu bandingkan dengan batas maksimal.",
        "Alur yang dalam membuat kampas baru cepat habis.",
        "Tromol yang tidak bulat membuat tuas rem berdenyut.",
      ],
    },
    RETURN_SPRINGS: {
      label: "Per pengembali",
      role: "Menarik kedua sepatu rem menjauhi tromol.",
      howItWorks:
        "Saat rem ditekan, kedua per ini tertarik. Begitu rem dilepas, per merapatkan sepatu lagi, jadi kampas tidak terus menggesek tromol.",
      checks: [
        "Per yang kendur membuat rem menyeret dan roda terasa berat.",
        "Kait yang bengkok atau berkarat harus diganti.",
      ],
    },
    SHOES: {
      label: "Sepatu rem",
      role: "Membawa kampas yang menekan dinding dalam tromol.",
      howItWorks:
        "Satu ujungnya bertumpu di pin, ujung lainnya didorong nok. Saat nok berputar, kedua sepatu membuka dan kampasnya menekan tromol.",
      checks: [
        "Ukur kampas di bagian yang paling tipis.",
        "Kampas yang kena oli atau gemuk harus diganti sepasang.",
        "Permukaan yang mengilap membuat rem kurang pakem.",
      ],
    },
    BRAKE_ARM: {
      label: "Lengan rem",
      role: "Meneruskan tarikan kabel rem ke nok.",
      howItWorks:
        "Kabel menarik ujung lengan, lalu lengan memutar nok di balik panel. Lengannya panjang, jadi tarikan ringan sudah cukup kuat untuk mendorong sepatu rem.",
      checks: [
        "Baut penjepit yang longgar membuat lengan selip di poros nok.",
        "Beri tanda sebelum dilepas supaya sudutnya sama saat dipasang lagi.",
      ],
    },
    WEAR_INDICATOR: {
      label: "Plat indikator",
      role: "Menunjukkan sisa kampas tanpa membongkar tromol.",
      howItWorks:
        "Plat ini ikut berputar bersama nok. Makin tipis kampasnya, makin jauh nok berputar, dan panahnya makin dekat ke tanda batas.",
      checks: ["Tekan rem penuh, lalu lihat panahnya. Kalau sejajar tanda batas, ganti sepatu rem."],
    },
    CAM: {
      label: "Nok rem",
      role: "Membuka kedua sepatu rem.",
      howItWorks:
        "Bentuknya lonjong. Saat diputar lengan rem, sisi panjangnya mendorong kedua ujung sepatu ke luar.",
      checks: [
        "Beri gemuk tipis di porosnya. Gemuk yang berlebihan bisa mengenai kampas.",
        "Nok yang aus membuat jarak main tuas makin jauh.",
      ],
    },
    BRAKE_PANEL: {
      label: "Panel rem",
      role: "Menutup tromol dan menjadi dudukan sepatu rem serta nok.",
      howItWorks:
        "Panel ini diam, tidak ikut berputar bersama roda. Di motor matic, panelnya menyatu dengan rumah gir belakang, jadi jarang dilepas. Di motor berantai, panelnya terpisah dan ikut lepas bersama roda.",
      checks: [
        "Bersihkan debu kampas dengan lap basah. Jangan ditiup karena debunya berbahaya kalau terhirup.",
        "Pin tumpuan sepatu rem harus bersih dan tidak aus.",
      ],
    },
  },
  removedAfter: {
    ADJUSTER: [],
    DRUM: ["ADJUSTER"],
    RETURN_SPRINGS: ["DRUM"],
    SHOES: ["RETURN_SPRINGS"],
    BRAKE_ARM: ["ADJUSTER"],
    WEAR_INDICATOR: ["BRAKE_ARM"],
    CAM: ["SHOES", "WEAR_INDICATOR"],
    BRAKE_PANEL: ["CAM"],
  },
};
