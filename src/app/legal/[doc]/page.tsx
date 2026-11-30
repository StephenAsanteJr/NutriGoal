import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DOCS, DOC_ORDER, LEGAL, contractPreamble, contractSections, type DocId } from "@/lib/legal";
import { LegalShell, Paper } from "../shell";
import { PrintButton } from "../PrintButton";

export function generateStaticParams() {
  return DOC_ORDER.map((doc) => ({ doc }));
}

export async function generateMetadata(props: PageProps<"/legal/[doc]">): Promise<Metadata> {
  const { doc } = await props.params;
  return { title: DOCS[doc as DocId]?.title ?? "Legal" };
}

/** A legal document laid out like a standard contract: centred title, numbered articles, lettered clauses, signature block. */
export default async function LegalDoc(props: PageProps<"/legal/[doc]">) {
  const { doc } = await props.params;
  const d = DOCS[doc as DocId];
  if (!d) notFound();
  const sections = contractSections(d);
  const policy = d.id === "privacy" || d.id === "cookies";
  return (
    <LegalShell>
      <div className="mb-3 flex justify-end print:hidden"><PrintButton /></div>
      <Paper>
        <p className="text-center text-[13px] tracking-[0.2em]">{LEGAL.name.toUpperCase()}</p>
        <h1 className="mt-3 text-center text-[22px] font-bold tracking-[0.06em]">{d.title.toUpperCase()}</h1>
        <p className="mt-2 text-center text-[14px]">
          Effective Date: {LEGAL.effective} &nbsp;|&nbsp; Version {d.version}
        </p>
        <p className="mt-1 text-center text-[13px] italic">Applies to: {d.audience}</p>
        <hr className="my-7 border-black" />
        <p className="text-justify">{contractPreamble(d)}</p>

        {sections.length > 4 && (
          <div className="mt-6 print:hidden">
            <p className="font-bold">TABLE OF CONTENTS</p>
            <ol className="mt-1 list-none text-[14px]">
              {sections.map((s) => (
                <li key={s.num}>
                  <a href={`#art-${s.num}`} className="text-black underline underline-offset-2">Section {s.num}. {s.title}</a>
                </li>
              ))}
            </ol>
          </div>
        )}

        <div className="mt-8 space-y-6">
          {sections.map((s) => (
            <section key={s.num} id={`art-${s.num}`} className="scroll-mt-6">
              <h2 className="font-bold">{s.num}.&nbsp;&nbsp;{s.title}</h2>
              <div className="mt-2 space-y-2.5">
                {s.paras.map((p, i) =>
                  p.kind === "item" ? (
                    <p key={i} className="flex gap-3 pl-8 text-justify">
                      <span className="w-6 shrink-0">{p.label}</span>
                      <span>{p.text}</span>
                    </p>
                  ) : (
                    <p key={i} className="text-justify">{p.text}</p>
                  ),
                )}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-12 break-inside-avoid">
          <p className="font-bold">{policy ? "ACKNOWLEDGMENT" : "ACKNOWLEDGED AND AGREED"}</p>
          <p className="mt-2 text-justify text-[14px]">
            {policy
              ? "By using the Services you acknowledge that you have read and understood this Policy."
              : "By checking the box or clicking the button that refers to this document, you agree to it electronically, with the same effect as a handwritten signature. NutriGoal keeps a record of the version and date of your acceptance."}
          </p>
          <div className="mt-8 grid grid-cols-1 gap-8 text-[14px] sm:grid-cols-2">
            <div>
              <div className="border-b border-black pb-1 italic">Accepted electronically</div>
              <div className="mt-1">Signature</div>
            </div>
            <div>
              <div className="border-b border-black pb-1 italic">Date of acceptance, as recorded</div>
              <div className="mt-1">Date</div>
            </div>
          </div>
          <p className="mt-10 text-center text-[12px]">— End of {d.title} —</p>
        </div>
      </Paper>
      <p className="mt-6 text-center text-[13px] print:hidden">
        {DOC_ORDER.filter((x) => x !== d.id).map((x, i) => (
          <span key={x}>{i ? "  ·  " : ""}<Link href={`/legal/${x}`} className="text-black underline underline-offset-2">{DOCS[x].title}</Link></span>
        ))}
      </p>
    </LegalShell>
  );
}
