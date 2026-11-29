import Link from "next/link";
import { Logo } from "@/components/Logo";

export function LegalShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-mist/60">
      <header className="border-b border-line bg-white print:hidden">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-6">
          <Logo />
          <nav className="flex gap-4 text-sm">
            <Link href="/legal" className="link">All policies</Link>
            <Link href="/contact" className="link">Contact</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-6 py-10">{children}</main>
    </div>
  );
}
