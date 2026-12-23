import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Page } from "@/components/page";
import { getCurrentUser, homePathFor } from "@/lib/session";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Masuk" };

export default function LoginPage() {
  return (
    <Page title="Masuk ke BengKelas">
      <Suspense>
        <RedirectIfLoggedIn />
      </Suspense>
      <p className="mb-6">Pakai akun dari guru untuk mulai latihan servis rem.</p>
      <LoginForm />
    </Page>
  );
}

async function RedirectIfLoggedIn() {
  const user = await getCurrentUser();
  if (user) redirect(homePathFor(user.role));
  return null;
}
