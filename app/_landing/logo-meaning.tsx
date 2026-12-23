import { LogoMark } from "@/components/logo";
import { LOGO_AXLE, LOGO_BOX, LOGO_NUT, LOGO_PLATE, LOGO_TICKS } from "@/lib/logo";

const MEANINGS = [
  {
    shape: LOGO_PLATE,
    title: "Huruf B dari pelat baja",
    text: "B untuk BengKelas: bengkel dan kelas jadi satu. Bentuknya padat seperti alat kerja.",
  },
  {
    shape: LOGO_TICKS,
    title: "Garis ukur di punggungnya",
    text: "Penggaris dari kelas, alat ukur dari bengkel. Ukur dulu, baru tentukan kerusakannya.",
  },
  {
    shape: LOGO_NUT,
    title: "Mur kuning",
    text: "Part yang sedang kamu kerjakan. Kuningnya diambil dari garis lantai bengkel.",
  },
  {
    shape: LOGO_AXLE,
    title: "Lubang bundar",
    text: "Poros roda, karena yang dipelajari di sini adalah sepeda motor.",
  },
];

export function LogoMeaning() {
  return (
    <section className="mx-auto max-w-6xl px-4 pt-16 pb-14 sm:px-6 lg:grid lg:grid-cols-[1fr_30rem] lg:items-center lg:gap-16 lg:pt-28 lg:pb-24">
      <LogoMark className="h-56 w-auto sm:h-72 lg:h-[30rem]" />
      <div>
        <h2 className="mt-10 text-3xl sm:text-4xl lg:mt-0">Arti logo BengKelas</h2>
        <dl className="mt-6 border-t border-muted">
          {MEANINGS.map(({ shape, title, text }) => (
            <div key={title} className="grid grid-cols-[3rem_1fr] gap-x-4 border-b border-muted py-4">
              <dt className="col-start-2 font-heading text-xl font-semibold">{title}</dt>
              <dd className="col-start-2">{text}</dd>
              <dd aria-hidden="true" className="col-start-1 row-span-2 row-start-1">
                <LogoDetail shape={shape} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/** Logo yang diredupkan, kecuali satu bagian yang sedang dijelaskan. */
function LogoDetail({ shape }: { shape: string }) {
  return (
    <svg viewBox={`0 0 ${LOGO_BOX.width} ${LOGO_BOX.height}`} className="h-14 w-auto">
      <path d={LOGO_PLATE} fillRule="evenodd" className="fill-muted" />
      <path d={shape} fillRule="evenodd" className="fill-active" />
    </svg>
  );
}
