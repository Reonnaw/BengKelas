import type { Motor } from "../generated/prisma/enums.ts";

export type Complaint = { title: string; complaint: string };

// BELUM DIVERIFIKASI: keluhan ini belum dicek ke buku servis.
/** Keluhan satu motor harus cocok untuk semua penyebabnya. Kalau tidak, jawabannya tertebak tanpa mengukur. */
export const COMPLAINTS: Record<Motor, Complaint> = {
  MATIC: { title: "Rem depan bunyi", complaint: "Rem depan bunyi dan kurang pakem." },
  MANUAL: { title: "Rem kurang pakem", complaint: "Rem depan kurang pakem walau tuasnya ditekan kuat." },
  KOPLING: { title: "Tuas rem bergetar", complaint: "Rem depan kurang pakem dan tuasnya bergetar." },
};
