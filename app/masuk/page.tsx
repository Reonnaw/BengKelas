import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LogoMark } from "@/components/logo";
import { MotorImage } from "@/components/motor-image";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser, homePathFor } from "@/lib/session";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Masuk" };

export default function LoginPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-panel">
      <SiteHeader current="login" />
      <main className="grid flex-1 content-center items-center overflow-hidden px-4 pt-4 pb-10 lg:grid-cols-[minmax(0,1fr)_26rem_minmax(0,1fr)] lg:py-10">
        <Suspense>
          <RedirectIfLoggedIn />
        </Suspense>
        <MotorImage
          motorId="MATIC"
          preload
          sizes="(min-width: 64rem) 45vw, 20rem"
          className="mx-auto w-72 max-w-none lg:mx-0 lg:w-[42rem] lg:justify-self-end"
        />
        <div className="relative mx-auto w-full max-w-md border border-line bg-white p-5 sm:p-8 lg:col-start-2">
          <LogoMark className="h-16 w-auto max-lg:hidden" />
          <h1 className="text-3xl lg:mt-5">Masuk ke BengKelas</h1>
          <p className="mt-2 mb-6 text-muted">Pakai akun yang dibagikan guru.</p>
          <LoginForm />
        </div>
        <MotorImage motorId="KOPLING" sizes="45vw" className="w-[42rem] max-w-none max-lg:hidden" />
      </main>
    </div>
  );
}

async function RedirectIfLoggedIn() {
  const user = await getCurrentUser();
  if (user) redirect(homePathFor(user.role));
  return null;
}
