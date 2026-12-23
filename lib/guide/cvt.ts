import type { SystemGuide } from "./types.ts";

export type CvtPart =
  | "FAN_PULLEY"
  | "CLUTCH_BELL"
  | "BELT"
  | "ROLLER_HOUSING"
  | "RAMP_PLATE"
  | "ROLLERS"
  | "CLUTCH_SHOES"
  | "CVT_SPRING"
  | "REAR_PULLEY";

// BELUM DIVERIFIKASI: penjelasan umum CVT motor matic, belum dicek ke buku servis.
export const CVT_GUIDE: SystemGuide<CvtPart> = {
  id: "CVT",
  label: "CVT",
  summary: "Meneruskan putaran mesin ke roda belakang dan mengubah rasionya tanpa pindah gigi.",
  working: {
    title: "Yang terjadi saat gas dibuka",
    steps: [
      "Poros engkol memutar puli depan.",
      "V-belt memutar puli belakang.",
      "Kampas kopling membuka dan menekan mangkuk kopling, lalu motor mulai jalan.",
      "Makin cepat putarannya, roller mendorong rumah roller sampai V-belt naik di puli depan.",
      "V-belt turun di puli belakang, jadi roda berputar lebih cepat.",
    ],
  },
  parts: {
    FAN_PULLEY: {
      label: "Kipas puli depan",
      role: "Sisi luar puli depan, sekaligus kipas pendingin CVT.",
      howItWorks:
        "Puli ini berputar bersama poros engkol, tetapi tidak bergeser. V-belt terjepit di antara permukaan miringnya dan rumah roller.",
      checks: [
        "Permukaan miringnya harus rata dan bebas gemuk.",
        "Sirip yang patah membuat putaran tidak seimbang.",
        "Kencangkan murnya dengan kunci momen sesuai angka di buku servis.",
      ],
    },
    CLUTCH_BELL: {
      label: "Mangkuk kopling",
      role: "Menerima putaran dari kampas kopling, lalu meneruskannya ke gir dan roda belakang.",
      howItWorks:
        "Saat mesin langsam, kampas kopling belum menyentuh mangkuk, jadi motor diam. Saat gas dibuka, kampas menekan dinding dalamnya dan mangkuk ikut berputar.",
      checks: [
        "Ukur diameter dalamnya, lalu bandingkan dengan batas maksimal.",
        "Dinding yang kebiruan berarti pernah terlalu panas.",
      ],
    },
    BELT: {
      label: "V-belt",
      role: "Memindahkan putaran dari puli depan ke puli belakang.",
      howItWorks:
        "Sisi miringnya dijepit kedua puli. Saat pelan, V-belt melingkar kecil di depan dan besar di belakang. Saat cepat, ukurannya bertukar.",
      checks: [
        "Ukur lebarnya, lalu bandingkan dengan batas minimal.",
        "Retak di antara gerigi berarti V-belt harus diganti.",
        "V-belt dan puli harus bebas oli supaya tidak selip.",
      ],
    },
    ROLLER_HOUSING: {
      label: "Rumah roller",
      role: "Sisi dalam puli depan yang bisa bergeser dan menyimpan roller.",
      howItWorks:
        "Saat roller terlempar ke luar, rumah roller terdorong mendekati kipas puli. Celahnya menyempit, lalu V-belt naik ke lingkar yang lebih besar.",
      checks: [
        "Jalur roller yang berlekuk membuat tarikan tersendat.",
        "Rumah roller harus bisa bergeser lancar di porosnya.",
      ],
    },
    RAMP_PLATE: {
      label: "Tutup rumah roller",
      role: "Menahan roller dari belakang supaya dorongannya mengarah ke rumah roller.",
      howItWorks:
        "Plat ini tidak bergeser. Karena permukaannya miring, roller yang bergerak ke luar terjepit dan mendorong rumah roller menjauh.",
      checks: [
        "Karet penuntun di tepinya yang aus menimbulkan bunyi.",
        "Permukaannya harus rata, tanpa bekas roller.",
      ],
    },
    ROLLERS: {
      label: "Roller",
      role: "Pemberat yang mengatur kapan rasio CVT berubah.",
      howItWorks:
        "Putaran mesin melempar keenam roller menjauhi poros. Roller ringan membuat rasio berubah di putaran mesin yang lebih tinggi. Roller berat membuatnya berubah lebih awal.",
      checks: [
        "Ukur diameternya, lalu bandingkan dengan batas minimal.",
        "Roller yang rata sebelah tidak bisa menggelinding dan harus diganti.",
        "Ganti keenamnya sekaligus dengan berat yang sama.",
      ],
    },
    CLUTCH_SHOES: {
      label: "Kampas kopling",
      role: "Menyambungkan putaran mesin ke roda secara otomatis.",
      howItWorks:
        "Tiga kampas ini ditahan per kecil. Saat putaran cukup cepat, gaya lemparnya mengalahkan per, lalu kampas membuka dan menekan mangkuk kopling.",
      checks: [
        "Ukur tebal ketiga kampasnya.",
        "Kampas yang mengilap membuat motor bergetar saat mulai jalan.",
        "Per kecil yang lemah membuat motor sudah jalan saat langsam.",
      ],
    },
    CVT_SPRING: {
      label: "Per CVT",
      role: "Menekan puli belakang supaya V-belt tetap terjepit.",
      howItWorks:
        "Per mendorong sisi puli belakang yang bisa bergeser. Saat V-belt tertarik ke puli depan, per tertekan dan celah puli belakang melebar.",
      checks: [
        "Ukur panjang bebasnya, lalu bandingkan dengan batas minimal.",
        "Per yang lemah membuat V-belt selip.",
      ],
    },
    REAR_PULLEY: {
      label: "Puli belakang",
      role: "Menerima putaran V-belt, lalu meneruskannya ke kampas kopling.",
      howItWorks:
        "Satu sisinya diam, satu sisinya bisa bergeser. Celahnya melebar saat V-belt tertarik ke depan, jadi V-belt turun ke lingkar yang lebih kecil.",
      checks: [
        "Permukaan miringnya harus rata, tanpa alur.",
        "Sisi yang bergeser harus bergerak lancar dan cukup gemuk.",
      ],
    },
  },
  removedAfter: {
    FAN_PULLEY: [],
    CLUTCH_BELL: [],
    BELT: ["FAN_PULLEY", "CLUTCH_BELL"],
    ROLLER_HOUSING: ["BELT"],
    RAMP_PLATE: ["ROLLER_HOUSING"],
    ROLLERS: ["RAMP_PLATE"],
    CLUTCH_SHOES: ["CLUTCH_BELL", "BELT"],
    CVT_SPRING: ["CLUTCH_SHOES"],
    REAR_PULLEY: ["CVT_SPRING"],
  },
};
