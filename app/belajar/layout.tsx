import { SiteHeader } from "@/components/site-header";

export default function LearnLayout({ children }: LayoutProps<"/belajar">) {
  return (
    <>
      <SiteHeader current="learn" />
      {children}
    </>
  );
}
