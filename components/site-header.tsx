import Link from "next/link";
import { type ReactNode, Suspense } from "react";
import { logout } from "@/app/masuk/actions";
import { Logo } from "@/components/logo";
import { getCurrentUser, homePathFor } from "@/lib/session";

export type HeaderSection = "learn" | "home" | "login";

export function SiteHeader({ current }: { current?: HeaderSection }) {
  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-6xl items-stretch justify-between gap-3 px-4 sm:px-6">
        <Link href="/" className="inline-flex min-h-14 items-center">
          <Logo />
        </Link>
        <nav aria-label="Menu utama" className="flex items-stretch gap-3 min-[22.5rem]:gap-4 sm:gap-6">
          <NavLink href="/belajar" isCurrent={current === "learn"}>
            Belajar<span className="hidden sm:inline">&nbsp;part</span>
          </NavLink>
          <Suspense fallback={<LoginLink current={current} />}>
            <AccountLinks current={current} />
          </Suspense>
        </nav>
      </div>
    </header>
  );
}

async function AccountLinks({ current }: { current?: HeaderSection }) {
  const user = await getCurrentUser();
  if (!user) return <LoginLink current={current} />;

  return (
    <>
      <NavLink href={homePathFor(user.role)} isCurrent={current === "home"}>
        {user.role === "TEACHER" ? "Kelas" : "Kasus"}
      </NavLink>
      <form action={logout} className="flex">
        <button className="cursor-pointer font-semibold text-muted hover:text-ink">Keluar</button>
      </form>
    </>
  );
}

function LoginLink({ current }: { current?: HeaderSection }) {
  return (
    <NavLink href="/masuk" isCurrent={current === "login"}>
      Masuk
    </NavLink>
  );
}

type NavLinkProps = { href: string; isCurrent: boolean; children: ReactNode };

function NavLink({ href, isCurrent, children }: NavLinkProps) {
  return (
    <Link
      href={href}
      aria-current={isCurrent ? "page" : undefined}
      className={`inline-flex min-w-11 items-center justify-center border-b-4 pt-1 font-semibold ${
        isCurrent ? "border-active" : "border-transparent hover:border-line"
      }`}
    >
      {children}
    </Link>
  );
}
