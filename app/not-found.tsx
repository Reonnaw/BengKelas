import Link from "next/link";
import { Page } from "@/components/page";
import { SiteHeader } from "@/components/site-header";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <Page title="Halaman tidak ditemukan">
        <p>Alamatnya salah, atau halaman ini bukan milik akunmu.</p>
        <Link href="/" className="btn btn-primary mt-6">
          Kembali ke awal
        </Link>
      </Page>
    </>
  );
}
