import { CLUTCH_GUIDE } from "./clutch.ts";
import type { SystemGuide } from "./types.ts";

export type DoubleClutchPart =
  | "LIFTER"
  | "SPRINGS"
  | "PRESSURE_PLATE"
  | "FRICTION_PLATES"
  | "STEEL_PLATES"
  | "HUB"
  | "SHOES"
  | "DRUM"
  | "BASKET";

// BELUM DIVERIFIKASI: penjelasan umum kopling ganda motor bebek, belum dicek ke buku servis.
export const DOUBLE_CLUTCH_GUIDE: SystemGuide<DoubleClutchPart> = {
  id: "DOUBLE_CLUTCH",
  label: "Kopling ganda",
  summary: "Dua kopling yang bekerja sendiri: satu karena putaran mesin, satu karena pedal gigi.",
  working: {
    title: "Dari motor diam sampai pindah gigi",
    steps: [
      "Saat langsam, kampas ganda belum menyentuh mangkuknya. Motor diam walau gigi sudah masuk.",
      "Gas dibuka, kampas ganda terlempar ke luar dan memutar mangkuknya.",
      "Gir di mangkuk memutar rumah kopling, lalu putarannya diteruskan ke transmisi.",
      "Pedal gigi diinjak. Pengungkit menggeser plat penekan, dan kopling kedua merenggang.",
      "Gigi berpindah. Saat pedal dilepas, per menjepit kampas kopling lagi.",
    ],
  },
  parts: {
    LIFTER: {
      label: "Pengungkit kopling",
      role: "Membebaskan kopling kedua saat pedal gigi diinjak.",
      howItWorks:
        "Poros pedal gigi memutar lengannya. Tiga bola di belakangnya menaiki alur, jadi putaran kecil itu berubah menjadi dorongan ke plat penekan.",
      checks: [
        "Setel jarak mainnya lewat baut penyetel di tutup kopling.",
        "Setelan yang terlalu longgar membuat gigi keras dipindah.",
        "Bola dan alurnya harus licin, tanpa lekukan.",
      ],
    },
    SPRINGS: {
      label: "Per kopling",
      role: "Menekan plat penekan supaya kampas dan plat kopling saling menjepit.",
      howItWorks:
        "Selama pedal gigi tidak diinjak, tekanan per membuat kopling kedua terus tersambung. Setiap per ditahan satu baut di tiang boss kopling.",
      checks: [
        "Ukur panjang bebasnya, lalu bandingkan dengan batas minimal.",
        "Kendurkan dan kencangkan bautnya sedikit demi sedikit secara menyilang.",
        "Ganti semuanya sekaligus supaya tekanannya rata.",
      ],
    },
    PRESSURE_PLATE: {
      label: "Plat penekan",
      role: "Meneruskan tekanan per ke tumpukan kampas dan plat kopling.",
      howItWorks:
        "Pinggirannya menekan tumpukan kampas secara merata. Saat digeser pengungkit, tekanannya hilang dan tumpukannya merenggang.",
      checks: [
        "Permukaan tekannya harus rata dan tidak tergores dalam.",
        "Bantalan di tengahnya harus berputar halus.",
      ],
    },
    FRICTION_PLATES: CLUTCH_GUIDE.parts.FRICTION_PLATES,
    STEEL_PLATES: CLUTCH_GUIDE.parts.STEEL_PLATES,
    HUB: CLUTCH_GUIDE.parts.HUB,
    SHOES: {
      label: "Kampas ganda",
      role: "Kopling pertama. Menyambung mesin secara otomatis saat gas dibuka.",
      howItWorks:
        "Kampas ini terpasang di poros engkol dan ditahan per kecil. Makin cepat putarannya, makin kuat gaya lemparnya, sampai kampas menekan dinding mangkuk.",
      checks: [
        "Ukur tebal kampasnya, lalu bandingkan dengan batas minimal.",
        "Kampas yang habis membuat gas naik tetapi motor lambat jalan.",
        "Per kecil yang lemah membuat motor merayap saat langsam.",
      ],
    },
    DRUM: {
      label: "Mangkuk kampas ganda",
      role: "Menerima putaran kampas ganda, lalu meneruskannya ke rumah kopling.",
      howItWorks:
        "Mangkuk ini bebas berputar di poros engkol. Begitu ditekan kampas ganda, mangkuk ikut berputar dan gir kecil di belakangnya memutar gir rumah kopling.",
      checks: [
        "Ukur diameter dalamnya, lalu bandingkan dengan batas maksimal.",
        "Dinding yang bergelombang membuat motor bergetar saat mulai jalan.",
      ],
    },
    BASKET: {
      label: "Rumah kopling",
      role: "Menerima putaran dari mangkuk kampas ganda dan membawa kampas kopling.",
      howItWorks:
        "Gir besar di punggungnya bertautan dengan gir kecil di mangkuk. Karena girnya lebih besar, putarannya lebih pelan tetapi tenaganya lebih kuat.",
      checks: [
        "Raba celahnya. Takik bekas telinga kampas membuat kopling sulit dibebaskan.",
        "Gigi gir yang gompal menimbulkan bunyi mendengung.",
      ],
    },
  },
  removedAfter: {
    LIFTER: [],
    SPRINGS: ["LIFTER"],
    PRESSURE_PLATE: ["SPRINGS"],
    FRICTION_PLATES: ["PRESSURE_PLATE"],
    STEEL_PLATES: ["PRESSURE_PLATE"],
    HUB: ["FRICTION_PLATES", "STEEL_PLATES"],
    SHOES: [],
    DRUM: ["SHOES"],
    BASKET: ["HUB"],
  },
};
