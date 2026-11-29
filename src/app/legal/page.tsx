import Link from "next/link";
import type { Metadata } from "next";
import { DOCS, DOC_ORDER, LEGAL } from "@/lib/legal";
import { LegalShell } from "./shell";

export const metadata: Metadata = { title: "Terms and policies" };

export default function LegalIndex() {
  return (
    <LegalShell>
      <div className="eyebrow">Legal</div>
      <h1 className="font-display mt-2 text-4xl">Terms and policies</h1>
      <p className="mt-2 text-sm text-slate">Effective {LEGAL.effective}. Which documents apply depends on how you use NutriGoal.</p>
      <ul className="mt-8 divide-y divide-line rounded-[3px] border border-line bg-white">
        {DOC_ORDER.map((id) => (
          <li key={id}>
            <Link href={`/legal/${id}`} className="flex flex-wrap items-baseline justify-between gap-2 px-5 py-4 hover:bg-mist">
              <span>
                <span className="font-bold text-ink">{DOCS[id].title}</span>
                <span className="block text-sm text-slate">{DOCS[id].summary}</span>
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-muted">{DOCS[id].audience}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-slate">Questions? <Link href="/contact?topic=legal" className="link">Contact the NutriGoal team</Link>.</p>
    </LegalShell>
  );
}
