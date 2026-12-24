import Link from "next/link";
import { Page } from "@/components/page";

export default function LearnNotFound() {
  return (
    <Page title="Halaman ini tidak ada">
      <p>Alamatnya mungkin salah ketik. Pilih lagi dari daftar motor.</p>
      <Link href="/belajar" className="btn btn-primary mt-6">
        Pilih motor
      </Link>
    </Page>
  );
}
