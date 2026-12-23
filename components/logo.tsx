import { LOGO_BOX, LOGO_NUT, LOGO_PLATE, LOGO_PLATE_SMALL } from "@/lib/logo";

type LogoMarkProps = { className?: string; isSmall?: boolean };

/** Lambang tanpa tulisan. Pelatnya mengikuti warna teks di sekitarnya. */
export function LogoMark({ className, isSmall = false }: LogoMarkProps) {
  return (
    <svg viewBox={`0 0 ${LOGO_BOX.width} ${LOGO_BOX.height}`} className={className} aria-hidden="true">
      <path d={isSmall ? LOGO_PLATE_SMALL : LOGO_PLATE} fill="currentColor" fillRule="evenodd" />
      <path d={LOGO_NUT} className="fill-active" />
    </svg>
  );
}

/** Lambang dan nama, dipakai di bagian atas setiap halaman. */
export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5 font-heading text-xl font-semibold">
      <LogoMark isSmall className="h-7 w-auto" />
      BengKelas
    </span>
  );
}
