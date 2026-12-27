import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";

type PageProps = {
  title: string;
  /** Kalimat dan tombol di bawah judul. */
  intro?: ReactNode;
  children: ReactNode;
};

export function Page({ title, intro, children }: PageProps) {
  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] flex-col">
      <main className="flex-1">
        <PageHeading title={title}>{intro}</PageHeading>
        <div className="mx-auto max-w-6xl px-4 pt-8 pb-16 sm:px-6 sm:pt-10 lg:pb-24">{children}</div>
      </main>
      <SiteFooter />
    </div>
  );
}

/** Kepala halaman. Tepi bawahnya berskala, sama seperti sisi lambang BengKelas. */
export function PageHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="bg-panel">
      <div className="mx-auto max-w-6xl px-4 pt-8 pb-7 sm:px-6 sm:pt-12 sm:pb-9">
        <h1 className="text-4xl sm:text-5xl">{title}</h1>
        {children && <div className="mt-3">{children}</div>}
      </div>
      <div aria-hidden="true" className="scale-edge h-4" />
    </div>
  );
}
