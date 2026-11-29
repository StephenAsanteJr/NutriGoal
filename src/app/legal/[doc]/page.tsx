import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DOCS, DOC_ORDER, LEGAL, type DocId } from "@/lib/legal";
import { LegalShell } from "../shell";

export function generateStaticParams() {
  return DOC_ORDER.map((doc) => ({ doc }));
}

export async function generateMetadata(props: PageProps<"/legal/[doc]">): Promise<Metadata> {
  const { doc } = await props.params;
  return { title: DOCS[doc as DocId]?.title ?? "Legal" };
}

/** Renders one legal document, with a table of contents. "• " paragraphs render as list items. */
export default async function LegalDoc(props: PageProps<"/legal/[doc]">) {
  const { doc } = await props.params;
  const d = DOCS[doc as DocId];
  if (!d) notFound();
  return (
    <LegalShell>
      <div className="eyebrow">Legal · {d.audience}</div>
      <h1 className="font-display mt-2 text-4xl">{d.title}</h1>
      <p className="mt-2 text-sm text-slate">Effective {LEGAL.effective} · version {d.version}</p>
      <p className="mt-4 max-w-3xl text-[15px] text-slate">{d.summary}</p>
      <nav aria-label="Contents" className="mt-6 rounded-[3px] border border-line bg-white p-4 text-sm print:hidden">
        <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Contents</div>
        <ol className="columns-1 gap-6 sm:columns-2">
          {d.sections.map((s, i) => (
            <li key={s.h} className="mb-1"><a href={`#s${i}`} className="text-ink hover:text-bain">{s.h}</a></li>
          ))}
        </ol>
      </nav>
      <article className="mt-8 space-y-7 rounded-[3px] border border-line bg-white p-6 sm:p-8">
        {d.sections.map((s, i) => {
          const blocks: React.ReactNode[] = [];
          let list: string[] = [];
          const flush = () => {
            if (list.length) blocks.push(<ul key={`l${blocks.length}`} className="ml-5 list-disc space-y-1">{list.map((li) => <li key={li}>{li}</li>)}</ul>);
            list = [];
          };
          for (const p of s.p) {
            if (p.startsWith("• ")) list.push(p.slice(2));
            else { flush(); blocks.push(<p key={`p${blocks.length}`}>{p}</p>); }
          }
          flush();
          return (
            <section key={s.h} id={`s${i}`} className="scroll-mt-24">
              <h2 className="text-lg font-bold text-ink">{s.h}</h2>
              <div className="mt-2 space-y-3 text-[15px] leading-relaxed text-slate">{blocks}</div>
            </section>
          );
        })}
      </article>
      <p className="mt-6 text-sm text-slate">
        Other documents: {DOC_ORDER.filter((x) => x !== d.id).map((x, i) => (
          <span key={x}>{i ? " · " : ""}<Link href={`/legal/${x}`} className="link">{DOCS[x].short}</Link></span>
        ))}
      </p>
    </LegalShell>
  );
}
