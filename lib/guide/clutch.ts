import type { SystemGuide } from "./types.ts";

export type ClutchPart =
  | "BOLTS"
  | "SPRINGS"
  | "PRESSURE_PLATE"
  | "RELEASE_ROD"
  | "FRICTION_PLATES"
  | "STEEL_PLATES"
  | "HUB"
  | "BASKET";

// BELUM DIVERIFIKASI: penjelasan umum kopling basah pelat banyak, belum dicek ke buku servis.
export const CLUTCH_GUIDE: SystemGuide<ClutchPart> = {
  id: "CLUTCH",
  label: "Kopling manual",
  summary: "Memutus dan menyambung putaran mesin ke transmisi dengan tuas di tangan kiri.",
  working: {
    title: "Yang terjadi saat tuas kopling ditarik",
    steps: [
      "Kabel dari setang memutar tuas pembebas di tutup mesin.",
      "Batang pembebas menarik plat penekan menjauh, melawan per kopling.",
      "Kampas dan plat kopling merenggang, jadi putaran mesin berhenti di rumah kopling.",
      "Gigi bisa dipindah karena transmisi tidak lagi didorong mesin.",
      "Tuas dilepas pelan-pelan, per menjepit tumpukannya lagi, dan motor kembali jalan.",
    ],
  },
  parts: {
    BOLTS: {
      label: "Baut kopling",
      role: "Menahan per kopling di tiang boss kopling.",
      howItWorks:
        "Setiap baut menekan satu per lewat ringnya. Karena semuanya menahan tegangan per, bautnya dikendurkan sedikit demi sedikit secara menyilang.",
      checks: [
        "Kencangkan menyilang dengan kunci momen sesuai angka di buku servis.",
        "Baut yang dikencangkan berlebihan bisa mematahkan tiang boss kopling.",
      ],
    },
    SPRINGS: {
      label: "Per kopling",
      role: "Menekan plat penekan supaya kampas dan plat kopling saling menjepit.",
      howItWorks:
        "Tekanan per inilah yang membuat kopling tersambung. Saat tuas ditarik, per tertekan lebih pendek dan jepitannya hilang.",
      checks: [
        "Ukur panjang bebasnya, lalu bandingkan dengan batas minimal.",
        "Per yang lemah membuat kopling selip saat menanjak.",
        "Ganti semuanya sekaligus supaya tekanannya rata.",
      ],
    },
    PRESSURE_PLATE: {
      label: "Plat penekan",
      role: "Meneruskan tekanan per ke tumpukan kampas dan plat kopling.",
      howItWorks:
        "Pinggirannya menekan kampas paling luar secara merata. Saat kopling dibebaskan, plat ini bergeser sedikit menjauh dan tumpukannya merenggang.",
      checks: [
        "Permukaan tekannya harus rata dan tidak tergores dalam.",
        "Bantalan di tengahnya harus berputar halus.",
      ],
    },
    RELEASE_ROD: {
      label: "Batang pembebas",
      role: "Menggeser plat penekan saat tuas kopling ditarik.",
      howItWorks:
        "Gerigi di ujungnya ditarik tuas pembebas di tutup mesin. Di sebagian motor, batangnya mendorong dari dalam poros. Hasilnya sama: plat penekan merenggang.",
      checks: [
        "Setel jarak main tuas kopling di setang. Kalau terlalu rapat, kopling terus selip.",
        "Beri oli mesin tipis di batangnya saat memasang.",
      ],
    },
    FRICTION_PLATES: {
      label: "Kampas kopling",
      role: "Meneruskan putaran rumah kopling ke plat kopling lewat gesekan.",
      howItWorks:
        "Telinga di tepi luarnya masuk ke celah rumah kopling, jadi kampas selalu berputar bersamanya. Kampas ditumpuk berselang-seling dengan plat kopling dan bekerja di dalam oli.",
      checks: [
        "Ukur tebalnya di beberapa titik, lalu bandingkan dengan batas minimal.",
        "Kampas yang gosong berbau hangus dan membuat kopling selip.",
        "Rendam kampas baru di oli mesin sebelum dipasang.",
      ],
    },
    STEEL_PLATES: {
      label: "Plat kopling",
      role: "Menerima gesekan kampas, lalu memutar boss kopling.",
      howItWorks:
        "Gigi di tepi dalamnya mengait boss kopling. Saat dijepit di antara dua kampas, plat ikut berputar dan meneruskan putaran ke transmisi.",
      checks: [
        "Letakkan di kaca rata, lalu periksa kelengkungannya dengan feeler gauge.",
        "Bercak kebiruan berarti plat pernah terlalu panas.",
      ],
    },
    HUB: {
      label: "Boss kopling",
      role: "Memutar poros primer transmisi.",
      howItWorks:
        "Alurnya mengait gigi dalam plat kopling, dan lubang tengahnya dikunci mur ke poros primer. Begitu kopling tersambung, boss kopling dan transmisi berputar bersama mesin.",
      checks: [
        "Raba alurnya. Bekas gigi plat yang dalam membuat kopling tersendat.",
        "Buka murnya dengan alat penahan boss kopling, jangan diganjal obeng.",
      ],
    },
    BASKET: {
      label: "Rumah kopling",
      role: "Menerima putaran poros engkol dan membawa kampas kopling.",
      howItWorks:
        "Gir besar di punggungnya selalu diputar gir poros engkol. Selama kopling dibebaskan, rumah kopling tetap berputar sendiri tanpa memutar transmisi.",
      checks: [
        "Raba celahnya. Takik bekas telinga kampas membuat kopling sulit dibebaskan.",
        "Per peredam yang longgar menimbulkan bunyi gemeretak saat langsam.",
      ],
    },
  },
  removedAfter: {
    BOLTS: [],
    SPRINGS: ["BOLTS"],
    PRESSURE_PLATE: ["SPRINGS"],
    RELEASE_ROD: ["PRESSURE_PLATE"],
    FRICTION_PLATES: ["PRESSURE_PLATE"],
    STEEL_PLATES: ["PRESSURE_PLATE"],
    HUB: ["FRICTION_PLATES", "STEEL_PLATES"],
    BASKET: ["HUB"],
  },
};
