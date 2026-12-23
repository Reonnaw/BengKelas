"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/lib/auth";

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
    return {
      username,
      error:
        error.type === "CredentialsSignin"
          ? "Username atau kata sandi salah. Periksa lagi, lalu coba masuk."
          : "Login gagal diproses. Coba lagi sebentar lagi.",
    };
  }
  return { username, error: null };
}

export async function logout() {
  await signOut({ redirectTo: "/masuk" });
}
