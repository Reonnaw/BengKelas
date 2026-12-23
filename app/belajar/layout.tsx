import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import { SystemTabs } from "./system-tabs";

export default function LearnLayout({ children }: LayoutProps<"/belajar">) {
  return (
    <>
      <SiteHeader current="learn" />
      <Suspense fallback={<div className="min-h-12 border-b border-line" />}>
        <SystemTabs />
      </Suspense>
      <main className="mx-auto max-w-6xl lg:grid lg:grid-cols-[1fr_24rem]">{children}</main>
    </>
  );
}
