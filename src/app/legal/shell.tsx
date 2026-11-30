import Link from "next/link";

/**
 * Legal pages look like printed contracts, not like the rest of the site: black serif type on white
 * paper, a neutral gray surround, no brand colours.
 */
export function LegalShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="legal-doc min-h-screen bg-[#ededed] text-black">
      <header className="border-b border-[#cfcfcf] bg-white print:hidden">
        <div className="mx-auto flex h-12 max-w-[8.5in] items-center justify-between px-6 text-sm">
          <Link href="/" className="font-bold tracking-[0.2em] text-black no-underline">NUTRIGOAL</Link>
          <nav className="flex gap-5">
            <Link href="/legal" className="text-black underline underline-offset-2">All documents</Link>
            <Link href="/contact?topic=legal" className="text-black underline underline-offset-2">Legal contact</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-[8.5in] px-3 py-8 sm:px-6 print:p-0">{children}</main>
    </div>
  );
}

/** One sheet of "paper". */
export function Paper({ children }: { children: React.ReactNode }) {
  return <div className="border border-[#cfcfcf] bg-white px-6 py-10 shadow-[0_1px_3px_rgba(0,0,0,0.12)] sm:px-[0.9in] sm:py-[0.9in] print:border-0 print:p-0 print:shadow-none">{children}</div>;
}
