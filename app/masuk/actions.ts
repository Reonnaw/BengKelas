"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/lib/auth";
import { TooManyLoginAttempts, WAIT_MINUTES } from "@/lib/login-limit";

export type LoginState = { username: string; error: string | null };

export async function login(_previous: LoginState, form: FormData): Promise<LoginState> {
  const username = String(form.get("username") ?? "");
  try {
    await signIn("credentials", {
      username,
      password: String(form.get("password") ?? ""),
      // Guru dipindahkan ke halamannya sendiri oleh requireStudent.
      redirectTo: "/kasus",
    });
  } catch (error) {
    // signIn juga melempar error khusus untuk berpindah halaman, jadi yang lain diteruskan.
    if (!(error instanceof AuthError)) throw error;
    return { username, error: explain(error) };
  }
  return { username, error: null };
}

function explain(error: AuthError) {
  if (error instanceof TooManyLoginAttempts) {
    return `Terlalu banyak percobaan masuk dengan username ini. Tunggu ${WAIT_MINUTES} menit, lalu coba lagi.`;
  }
  return error.type === "CredentialsSignin"
    ? "Username atau kata sandi salah. Periksa lagi, lalu coba masuk."
    : "Login gagal diproses. Coba lagi sebentar lagi.";
}

export async function logout() {
  await signOut({ redirectTo: "/masuk" });
}
