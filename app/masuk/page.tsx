import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LogoMark } from "@/components/logo";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser, homePathFor } from "@/lib/session";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Masuk" };

export default function LoginPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader current="login" />
      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-4 pt-6 pb-12">
        <Suspense>
          <RedirectIfLoggedIn />
        </Suspense>
        <LogoMark className="h-20 w-auto self-start sm:h-24" />
        <h1 className="mt-6 text-3xl">Masuk ke BengKelas</h1>
        <p className="mt-2 mb-6 text-muted">Pakai akun yang dibagikan guru.</p>
        <LoginForm />
      </main>
    </div>
  );
}

async function RedirectIfLoggedIn() {
  const user = await getCurrentUser();
  if (user) redirect(homePathFor(user.role));
  return null;
}
