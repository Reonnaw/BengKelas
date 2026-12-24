import { useSyncExternalStore } from "react";

export type ViewMode = "3D" | "2D";

const STORAGE_KEY = "bengkelas-tampilan";
const listeners = new Set<() => void>();
let current: ViewMode | null = null;

/** Diingat peramban, supaya siswa dengan HP yang lemah cukup memilih sekali. */
export function changeViewMode(mode: ViewMode) {
  current = mode;
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // Penyimpanan peramban bisa dimatikan. Pilihannya tetap berlaku sampai halaman ditutup.
  }
  for (const notify of listeners) notify();
}

/** Bernilai null selama halaman belum aktif, karena server tidak tahu pilihan siswa. */
export function useViewMode() {
  return useSyncExternalStore(subscribe, readMode, () => null);
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

function readMode(): ViewMode {
  current ??= readSavedMode();
  return current;
}

function readSavedMode(): ViewMode {
  try {
    return localStorage.getItem(STORAGE_KEY) === "2D" ? "2D" : "3D";
  } catch {
    return "3D";
  }
}
