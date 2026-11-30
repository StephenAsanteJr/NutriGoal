import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser, homeFor } from "@/lib/auth";
import { DOCS, LEGAL, type DocId } from "@/lib/legal";
import { pendingDocs } from "@/lib/legal-accept";
import { logout } from "@/actions/auth";
import { LegalShell, Paper } from "../shell";
import { AcceptForm } from "./AcceptForm";

export const metadata: Metadata = { title: "Review our terms" };

const LABEL: Record<DocId, string> = {
  terms: "I agree to the Terms of Service, including binding individual arbitration and the class-action waiver.",
  member: "I agree to the Member Terms.",
  consent: "I have read the Member Consent Form and give my informed consent.",
  clinician: "I agree to the Clinician Services Agreement.",
  organization: "I agree to the Organization Agreement on behalf of my organization.",
  privacy: "I have read the Privacy Policy and Cookie Policy.",
  cookies: "I have read the Cookie Policy.",
};

/** Shown to anyone who hasn't accepted the current version of a document their account type requires. */
export default async function AcceptLegal(props: PageProps<"/legal/accept">) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/legal/accept");
  const pending = pendingDocs(user);
  const sp = await props.searchParams;
  const next = typeof sp.next === "string" ? sp.next : "";
  if (!pending.length) redirect(next.startsWith("/") && !next.startsWith("//") ? next : homeFor(user));
  return (
    <LegalShell>
      <Paper>
        <h1 className="text-center text-[22px] font-bold tracking-[0.06em]">ACCEPTANCE OF TERMS</h1>
        <p className="mt-2 text-center text-[14px]">Effective Date: {LEGAL.effective}</p>
        <hr className="my-7 border-black" />
        <p className="mb-6 text-justify">
          {user.name}, before you continue, please read each document below and indicate your agreement. Your acceptance is recorded with the
          document version and date.
        </p>
        <AcceptForm docs={pending.map((d) => ({ id: d, title: DOCS[d].title, label: LABEL[d] }))} next={next} />
        <form action={logout} className="mt-4 text-center">
          <button className="text-[14px] text-black underline">Sign out instead</button>
        </form>
      </Paper>
    </LegalShell>
  );
}
