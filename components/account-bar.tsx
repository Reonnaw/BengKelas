import { logout } from "@/app/masuk/actions";

export function AccountBar({ name }: { name: string }) {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-4 px-4 py-2">
        <p className="min-w-0 truncate text-muted">{name}</p>
        <form action={logout}>
          <button className="min-h-12 cursor-pointer font-semibold underline">Keluar</button>
        </form>
      </div>
    </header>
  );
}
