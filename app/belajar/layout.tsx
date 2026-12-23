import { SiteHeader } from "@/components/site-header";
import { LearnView } from "./learn-view";

export default function LearnLayout({ children }: LayoutProps<"/belajar">) {
  return (
    <>
      <SiteHeader current="learn" />
      <main className="mx-auto max-w-6xl lg:grid lg:grid-cols-[1fr_24rem]">
        <LearnView />
        <div className="px-4 pt-6 pb-16 sm:px-6 lg:border-l lg:border-line lg:pt-8">{children}</div>
      </main>
    </>
  );
}
