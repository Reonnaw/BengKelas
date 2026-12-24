export type SystemId =
  | "DISC_BRAKE"
  | "DRUM_BRAKE"
  | "CVT"
  | "ENGINE"
  | "CLUTCH"
  | "DOUBLE_CLUTCH"
  | "GEARBOX"
  | "CHAIN_DRIVE";

export type PartGuide = {
  label: string;
  role: string;
  howItWorks: string;
  checks: readonly string[];
};

/** Materi belajar satu sistem motor. */
export type SystemGuide<Part extends string = string> = {
  id: SystemId;
  label: string;
  summary: string;
  working: { title: string; steps: readonly string[] };
  /** Ditulis sesuai urutan bongkar. */
  parts: Record<Part, PartGuide>;
  /** Part yang harus dilepas lebih dulu. */
  removedAfter: Record<Part, readonly Part[]>;
};

export type MotorId = "MATIC" | "MANUAL" | "KOPLING";

/** Satu jenis motor beserta sistem yang bisa dipelajari di dalamnya. */
export type MotorGuide = {
  id: MotorId;
  label: string;
  /** Yang membedakannya dari motor lain. */
  summary: string;
  /** Dibandingkan berjajar di halaman pilih motor. */
  gearShift: string;
  clutch: string;
  finalDrive: string;
  systems: readonly SystemGuide[];
};
