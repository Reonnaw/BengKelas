import { randomInt } from "node:crypto";

export const MAX_NEW_STUDENTS = 40;
const MAX_NAME_LENGTH = 60;
const PASSWORD_LENGTH = 8;
/** Tanpa huruf dan angka yang mirip, seperti l dan 1, karena kata sandinya disalin dari kertas. */
const PASSWORD_CHARACTERS = "abcdefghjkmnpqrstuvwxyz23456789";

/** Satu nama per baris. Baris kosong dan spasi berlebih dibuang. */
export function parseNames(text: string) {
  return text
    .split("\n")
    .map((line) => line.trim().replace(/\s+/g, " ").slice(0, MAX_NAME_LENGTH))
    .filter((name) => name.length > 0);
}

/** "Budi Santoso" menjadi "budi.santoso", sama seperti cara login membaca username. */
export function toUsername(name: string) {
  const words = name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().match(/[a-z0-9]+/g);
  return words ? words.slice(0, 2).join(".") : "siswa";
}

/** Nama yang sama mendapat nomor di belakangnya. */
export function createUsernames(names: readonly string[], taken: ReadonlySet<string>) {
  const used = new Set(taken);
  return names.map((name) => {
    const base = toUsername(name);
    let username = base;
    for (let number = 2; used.has(username); number++) username = `${base}${number}`;
    used.add(username);
    return username;
  });
}

export function createPassword() {
  return Array.from({ length: PASSWORD_LENGTH }, () => PASSWORD_CHARACTERS[randomInt(PASSWORD_CHARACTERS.length)]).join("");
}
