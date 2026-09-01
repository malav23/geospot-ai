import Link from "next/link";
import { Logo } from "./Logo";

export function Nav() {
  return (
    <header className="sticky top-0 z-40 w-full bg-ink-950/70 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <div className="flex items-center gap-8">
          <Logo />
          <nav className="hidden items-center gap-6 text-sm font-semibold text-mist md:flex">
            <Link href="/#play" className="hover:text-white">Play</Link>
            <Link href="/#agents" className="hover:text-white">Agents</Link>
            <Link href="/agents" className="hover:text-white">API</Link>
          </nav>
        </div>
        <Link href="/#play" className="btn btn-green px-5 py-2.5 text-sm">
          Play now
        </Link>
      </div>
    </header>
  );
}
