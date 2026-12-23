import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser, homePathFor } from "@/lib/session";
import brakeImage from "@/public/rem-depan.webp";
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
        <Image src={brakeImage} alt="" sizes="9rem" className="w-24 sm:w-36" priority />
        <h1 className="mt-4 text-3xl">Masuk ke BengKelas</h1>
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
