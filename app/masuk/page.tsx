import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser, homePathFor } from "@/lib/session";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Masuk" };

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-4 py-6">
      <Suspense>
        <RedirectIfLoggedIn />
      </Suspense>
      <h1 className="text-3xl">Masuk ke BengKelas</h1>
      <p className="mt-2 mb-6">Pakai akun dari guru untuk mulai latihan servis rem.</p>
      <LoginForm />
    </main>
  );
}

async function RedirectIfLoggedIn() {
  const user = await getCurrentUser();
  if (user) redirect(homePathFor(user.role));
  return null;
}
