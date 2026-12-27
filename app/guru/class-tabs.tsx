import Link from "next/link";
import type { Classroom } from "@/lib/classrooms";

type ClassTabsProps = { classrooms: readonly Classroom[]; currentId: string; path: "/guru" | "/guru/siswa" };

/** Baru tampil kalau gurunya mengajar lebih dari satu kelas. */
export function ClassTabs({ classrooms, currentId, path }: ClassTabsProps) {
  if (classrooms.length < 2) return null;

  return (
    <nav aria-label="Pilih kelas" className="mb-5 border-b border-line">
      <ul className="flex flex-wrap gap-x-6">
        {classrooms.map(({ id, name }) => (
          <li key={id}>
            <Link
              href={`${path}?kelas=${id}`}
              aria-current={id === currentId ? "page" : undefined}
              className={`flex min-h-12 items-center border-b-4 pt-1 font-semibold ${
                id === currentId ? "border-active" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
