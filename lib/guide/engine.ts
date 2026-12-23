import type { SystemGuide } from "./types.ts";

export type EnginePart =
  | "SPARK_PLUG"
  | "ROCKER_ARMS"
  | "TIMING_CHAIN"
  | "CAMSHAFT"
  | "CYLINDER_HEAD"
  | "VALVES"
  | "CYLINDER_BLOCK"
  | "PISTON"
  | "CRANKSHAFT"
  | "CONNECTING_ROD";

// BELUM DIVERIFIKASI: penjelasan umum mesin 4 langkah satu silinder, belum dicek ke buku servis.
export const ENGINE_GUIDE: SystemGuide<EnginePart> = {
  id: "ENGINE",
  label: "Mesin",
  summary: "Mesin 4 langkah satu silinder yang membakar bensin untuk memutar poros engkol.",
  working: {
    title: "Empat langkah di dalam silinder",
    steps: [
      "Isap: piston turun, katup isap terbuka, campuran bensin dan udara masuk.",
      "Kompresi: kedua katup tertutup, piston naik dan memampatkan campuran.",
      "Usaha: busi memercikkan api, lalu ledakannya mendorong piston turun.",
      "Buang: katup buang terbuka, piston naik dan mendorong gas sisa keluar.",
    ],
  },
  parts: {
    SPARK_PLUG: {
      label: "Busi",
      role: "Memercikkan api yang membakar campuran bensin dan udara.",
      howItWorks:
        "Koil mengirim listrik bertegangan tinggi ke busi. Listriknya meloncat di celah elektroda sesaat sebelum piston sampai di titik mati atas.",
      checks: [
        "Ukur celah elektroda dengan feeler gauge.",
        "Lihat warna ujungnya. Kerak hitam kering berarti bensinnya terlalu banyak.",
        "Keramik yang retak membuat mesin brebet.",
      ],
    },
    ROCKER_ARMS: {
      label: "Pelatuk katup",
      role: "Menekan katup supaya terbuka.",
      howItWorks:
        "Bekerja seperti jungkat-jungkit. Satu ujungnya didorong noken as, ujung lainnya menekan batang katup.",
      checks: [
        "Setel celah katup saat mesin dingin dan piston di titik mati atas akhir kompresi.",
        "Celah yang terlalu lebar menimbulkan bunyi ketukan.",
        "Celah yang terlalu rapat membuat katup tidak menutup penuh.",
      ],
    },
    TIMING_CHAIN: {
      label: "Rantai keteng",
      role: "Memutar noken as mengikuti poros engkol.",
      howItWorks:
        "Gir di noken as bergigi dua kali lebih banyak daripada gir di poros engkol. Jadi noken as berputar satu kali setiap poros engkol berputar dua kali.",
      checks: [
        "Rantai yang kendur menimbulkan bunyi gemerisik di sisi mesin.",
        "Putar mesin ke titik mati atas sebelum rantai dilepas dari gir noken as.",
        "Saat memasang, sejajarkan tanda di gir dengan tanda di kepala silinder.",
      ],
    },
    CAMSHAFT: {
      label: "Noken as",
      role: "Mengatur kapan katup membuka dan menutup.",
      howItWorks:
        "Tonjolannya mendorong pelatuk katup bergantian. Satu tonjolan untuk katup isap, satu lagi untuk katup buang.",
      checks: [
        "Ukur tinggi tonjolannya, lalu bandingkan dengan batas minimal.",
        "Goresan di tonjolan sering terjadi karena oli kurang.",
      ],
    },
    CYLINDER_HEAD: {
      label: "Kepala silinder",
      role: "Menutup silinder dan membentuk ruang bakar.",
      howItWorks:
        "Di sini ada saluran masuk, saluran buang, dudukan katup, dan lubang busi. Paking di bawahnya menahan tekanan supaya tidak bocor.",
      checks: [
        "Periksa kerataan permukaannya dengan mistar baja dan feeler gauge.",
        "Kencangkan mur menyilang dan bertahap sesuai buku servis.",
        "Ganti pakingnya setiap kali kepala silinder dibuka.",
      ],
    },
    VALVES: {
      label: "Katup",
      role: "Pintu masuk campuran bensin dan udara, serta pintu keluar gas sisa.",
      howItWorks:
        "Pelatuk menekan katup sampai terbuka, lalu per menutupnya lagi. Katup isap dan katup buang tidak pernah terbuka penuh bersamaan.",
      checks: [
        "Katup yang bocor membuat kompresi turun dan mesin susah hidup.",
        "Ukur panjang bebas pernya, lalu bandingkan dengan batas minimal.",
        "Batang katup yang bengkok harus diganti.",
      ],
    },
    CYLINDER_BLOCK: {
      label: "Blok silinder",
      role: "Tempat piston bergerak naik turun.",
      howItWorks:
        "Dinding dalamnya halus dan dilapisi oli tipis. Sirip di luarnya memperluas permukaan supaya panas cepat lepas ke udara.",
      checks: [
        "Ukur diameter dalamnya di beberapa titik untuk mencari keausan.",
        "Baret di dinding membuat oli ikut terbakar.",
        "Bersihkan siripnya supaya mesin tidak terlalu panas.",
      ],
    },
    PISTON: {
      label: "Piston",
      role: "Menerima dorongan ledakan, lalu meneruskannya ke batang piston. Di bengkel disebut seher.",
      howItWorks:
        "Ledakan di ruang bakar mendorong piston ke bawah. Ring di sekelilingnya menahan tekanan dan menyapu oli dari dinding silinder.",
      checks: [
        "Ukur celah ujung ring piston di dalam silinder.",
        "Asap knalpot yang putih kebiruan bisa berarti ringnya aus.",
        "Perhatikan tanda arah di kepala piston sebelum dipasang lagi.",
      ],
    },
    CRANKSHAFT: {
      label: "Poros engkol",
      role: "Mengubah gerak naik turun piston menjadi putaran. Di bengkel disebut kruk as.",
      howItWorks:
        "Pin engkolnya tidak segaris dengan poros, jadi dorongan piston membuat poros berputar. Bandulnya menjaga putaran tetap halus.",
      checks: [
        "Ukur keolengan porosnya dengan dial gauge.",
        "Bantalan yang aus menimbulkan bunyi dengung.",
      ],
    },
    CONNECTING_ROD: {
      label: "Batang piston",
      role: "Menghubungkan piston dengan poros engkol.",
      howItWorks:
        "Ujung kecilnya memegang pin piston, ujung besarnya memegang pin engkol. Di banyak motor, batang ini menyatu dengan poros engkol.",
      checks: [
        "Goyangkan ujung besarnya ke atas dan ke bawah. Kalau longgar, bantalannya aus.",
        "Bunyi ketukan berat dari bawah mesin bisa berasal dari sini.",
      ],
    },
  },
  removedAfter: {
    SPARK_PLUG: [],
    ROCKER_ARMS: [],
    TIMING_CHAIN: ["SPARK_PLUG"],
    CAMSHAFT: ["ROCKER_ARMS", "TIMING_CHAIN"],
    CYLINDER_HEAD: ["SPARK_PLUG", "CAMSHAFT"],
    VALVES: ["CYLINDER_HEAD"],
    CYLINDER_BLOCK: ["CYLINDER_HEAD"],
    PISTON: ["CYLINDER_BLOCK"],
    CRANKSHAFT: ["PISTON"],
    CONNECTING_ROD: ["CRANKSHAFT"],
  },
};
