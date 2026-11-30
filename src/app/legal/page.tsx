import Link from "next/link";
import type { Metadata } from "next";
import { DOCS, DOC_ORDER, LEGAL } from "@/lib/legal";
import { LegalShell, Paper } from "./shell";

export const metadata: Metadata = { title: "Terms and policies" };

export default function LegalIndex() {
  return (
    <LegalShell>
      <Paper>
        <p className="text-center text-[13px] tracking-[0.2em]">{LEGAL.name.toUpperCase()}</p>
        <h1 className="mt-3 text-center text-[22px] font-bold tracking-[0.06em]">LEGAL DOCUMENTS</h1>
        <p className="mt-2 text-center text-[14px]">Effective Date: {LEGAL.effective}</p>
        <hr className="my-7 border-black" />
        <p className="text-justify">The following documents govern use of the NutriGoal website and mobile application. Which documents apply depends on how you use NutriGoal.</p>
        <table className="mt-6 w-full border-collapse text-[14px]">
          <thead>
            <tr className="border-b border-black text-left">
              <th className="py-2 pr-3 font-bold">No.</th>
              <th className="py-2 pr-3 font-bold">Document</th>
              <th className="py-2 font-bold">Applies to</th>
            </tr>
          </thead>
          <tbody>
            {DOC_ORDER.map((id, i) => (
              <tr key={id} className="border-b border-[#cfcfcf] align-top">
                <td className="py-2 pr-3">{i + 1}.</td>
                <td className="py-2 pr-3"><Link href={`/legal/${id}`} className="text-black underline underline-offset-2">{DOCS[id].title}</Link></td>
                <td className="py-2">{DOCS[id].audience}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-8 text-[14px]">Questions about these documents: <Link href="/contact?topic=legal" className="text-black underline underline-offset-2">contact NutriGoal</Link>.</p>
      </Paper>
    </LegalShell>
  );
}
