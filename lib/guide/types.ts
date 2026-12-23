export type SystemId = "DISC_BRAKE" | "DRUM_BRAKE" | "CVT" | "ENGINE";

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
