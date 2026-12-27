import Link from "next/link";
import { LogoMark } from "@/components/logo";
import { MOTORS, motorPath } from "@/lib/guide";

/** Penutup semua halaman selain beranda, yang punya penutupnya sendiri. */
export function SiteFooter() {
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[auto_1fr_20rem] md:gap-14 lg:py-14">
        <LogoMark className="h-16 w-auto lg:h-20" />
        <nav aria-label="Belajar part">
          <p className="font-heading text-xl font-semibold">Belajar part</p>
          <ul className="mt-1 flex flex-wrap gap-x-6">
            {Object.values(MOTORS).map((motor) => (
              <li key={motor.id}>
                <Link
                  href={motorPath(motor)}
                  className="link inline-flex min-h-11 items-center focus-visible:outline-white"
                >
                  {motor.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p>
          Ukuran rem dan urutan servis di BengKelas BELUM DIVERIFIKASI ke buku servis. Pakai untuk latihan, bukan acuan
          servis motor sungguhan.
        </p>
      </div>
    </footer>
  );
}
