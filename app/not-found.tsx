import Link from "next/link";
import { Page } from "@/components/page";

export default function NotFound() {
  return (
    <Page title="Halaman tidak ditemukan">
      <p>Alamatnya salah, atau halaman ini bukan milik akunmu.</p>
      <Link href="/" className="btn btn-primary mt-4">
        Kembali ke awal
      </Link>
    </Page>
  );
}
