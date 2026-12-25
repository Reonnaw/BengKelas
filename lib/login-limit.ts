import "server-only";
import { CredentialsSignin } from "next-auth";
import { db } from "@/lib/db";

const MAX_ATTEMPTS = 10;
export const WAIT_MINUTES = 10;

export class TooManyLoginAttempts extends CredentialsSignin {}

/** Dihitung per username dan alamat IP, supaya orang lain tidak bisa mengunci akun seseorang. */
type LoginAttempt = { username: string; ip: string };

/**
 * Mencatat satu percobaan login. Melempar TooManyLoginAttempts kalau sudah melewati batas.
 * shortcut: tebakan dari banyak alamat IP belum dibatasi, tambah batas per username kalau itu terjadi.
 */
export async function recordLoginAttempt(attempt: LoginAttempt) {
  const expiry = new Date(Date.now() - WAIT_MINUTES * 60_000);
  await db.loginAttempt.deleteMany({ where: { createdAt: { lt: expiry } } });

  // Dicatat dulu, baru dihitung. Kalau dibalik, tebakan yang dikirim bersamaan lolos semua.
  await db.loginAttempt.create({ data: attempt });
  const count = await db.loginAttempt.count({ where: attempt });
  if (count > MAX_ATTEMPTS) throw new TooManyLoginAttempts();
}

export async function clearLoginAttempts(attempt: LoginAttempt) {
  await db.loginAttempt.deleteMany({ where: attempt });
}
