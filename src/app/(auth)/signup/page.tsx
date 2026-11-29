import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentUser, homeFor } from "@/lib/auth";
import { db } from "@/lib/db";
import { SsoButtons } from "@/components/SsoButtons";
import { hasActiveManager } from "@/lib/setup";
import { SignupForm } from "./SignupForm";
import { ClinicianSignupForm, ManagerSignupForm, OrgManagerSignupForm } from "./StaffSignupForms";
import { getOrgByCode } from "@/lib/org-wellness";

export const metadata: Metadata = { title: "Create your account" };

const ROLES = [
  { id: "member", label: "Member", sub: "Get plans for your goals" },
  { id: "clinician", label: "Clinician", sub: "MD, DO, RD or nutritionist" },
  { id: "org", label: "Organization", sub: "Employers, health plans, schools" },
  { id: "manager", label: "NutriGoal team", sub: "Internal management" },
] as const;

export default async function SignupPage(props: PageProps<"/signup">) {
  const user = await getCurrentUser();
  if (user) redirect(homeFor(user));
  const sp = await props.searchParams;
  const role = ROLES.some((r) => r.id === sp.role) ? (sp.role as (typeof ROLES)[number]["id"]) : "member";
  const ref = typeof sp.ref === "string" ? sp.ref.trim().toUpperCase().slice(0, 20) : "";
  const orgCode = typeof sp.org === "string" ? sp.org.trim().toUpperCase().slice(0, 12) : "";
  const invitedBy = orgCode ? getOrgByCode(orgCode) : undefined;
  // Members choose: signing up on their own, or through an organization (employer, health plan, school).
  const viaOrg = sp.path === "org" || !!orgCode;
  const referrer = ref
    ? (db().prepare("SELECT name, credential FROM users WHERE referral_code = ? AND role = 'clinician' AND staff_status = 'active'").get(ref) as { name: string; credential: string | null } | undefined)
    : undefined;

  return (
    <>
      <h1 className="font-display text-4xl">Create your account</h1>
      <p className="mt-2 text-sm text-slate">
        Choose how you&apos;ll use NutriGoal. Already have an account?{" "}
        <Link href="/login" className="link">
          Sign in
        </Link>
      </p>

      <nav className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Account type">
        {ROLES.map((r) => (
          <Link
            key={r.id}
            href={`/signup?role=${r.id}${ref ? `&ref=${encodeURIComponent(ref)}` : ""}${invitedBy ? `&org=${invitedBy.invite_code}` : ""}`}
            aria-current={role === r.id ? "page" : undefined}
            className={`rounded-[3px] border px-3 py-3 text-center transition ${role === r.id ? "border-bcg-deep bg-bcg-tint" : "border-line hover:border-ink"}`}
          >
            <div className={`text-sm font-bold ${role === r.id ? "text-bcg-deep" : "text-ink"}`}>{r.label}</div>
            <div className="mt-0.5 text-[11px] leading-tight text-muted">{r.sub}</div>
          </Link>
        ))}
      </nav>

      {role === "member" && (
        <>
          <div className="mt-6 grid grid-cols-2 gap-2 rounded-[3px] bg-mist p-1" role="tablist" aria-label="How you're joining">
            <Link
              href={`/signup?role=member${ref ? `&ref=${encodeURIComponent(ref)}` : ""}`}
              role="tab"
              aria-selected={!viaOrg}
              className={`rounded-[2px] px-3 py-2 text-center text-sm font-bold ${!viaOrg ? "bg-white text-ink shadow-sm" : "text-slate hover:text-ink"}`}
            >
              Just me
              <span className="block text-[11px] font-normal text-muted">I&apos;m signing up on my own</span>
            </Link>
            <Link
              href={`/signup?role=member&path=org${ref ? `&ref=${encodeURIComponent(ref)}` : ""}`}
              role="tab"
              aria-selected={viaOrg}
              className={`rounded-[2px] px-3 py-2 text-center text-sm font-bold ${viaOrg ? "bg-white text-ink shadow-sm" : "text-slate hover:text-ink"}`}
            >
              Through my organization
              <span className="block text-[11px] font-normal text-muted">Employer, health plan or school</span>
            </Link>
          </div>
          {referrer && (
            <p className="mt-6 rounded-[3px] bg-bcg-tint px-4 py-2.5 text-sm text-bcg-deep">
              <strong>{referrer.name}</strong>
              {referrer.credential ? `, ${referrer.credential}` : ""} invited you to NutriGoal.
            </p>
          )}
          {viaOrg && !invitedBy ? (
            <div className="mt-6">
              <p className="text-sm text-slate">
                Enter the invite code your organization shared (or open the invite link they sent). Your organization only ever sees
                de-identified group totals, never your name or health information.
              </p>
              {orgCode && <p className="mt-3 rounded-[3px] border border-alert/30 bg-alert-tint px-4 py-2.5 text-sm text-alert">We couldn&apos;t find an active organization with that code. Check it and try again.</p>}
              <form action="/signup" method="get" className="mt-4 flex gap-2">
                <input type="hidden" name="role" value="member" />
                {ref && <input type="hidden" name="ref" value={ref} />}
                <label htmlFor="org-code" className="sr-only">Invite code</label>
                <input id="org-code" name="org" defaultValue={orgCode} placeholder="Invite code, e.g. K7P2QX9M" autoCapitalize="characters" className="input font-mono uppercase" />
                <button className="btn-primary shrink-0">Continue</button>
              </form>
              <p className="mt-3 text-xs text-muted">No code? Ask your benefits or HR team, or <Link href={`/signup?role=member${ref ? `&ref=${encodeURIComponent(ref)}` : ""}`} className="underline">sign up on your own</Link>; you can join an organization later in Membership.</p>
            </div>
          ) : (
            <>
              {invitedBy && (
                <p className="mt-6 rounded-[3px] bg-bcg-tint px-4 py-2.5 text-sm text-bcg-deep">
                  You&apos;re joining through <strong>{invitedBy.name}</strong>. They sponsor NutriGoal and see only de-identified group totals.
                </p>
              )}
              <p className="mt-6 text-sm text-slate">Free to join. Next you&apos;ll tell us about yourself, build your profile, then send your first goal ticket when you&apos;re ready.</p>
              <SsoButtons referral={referrer ? ref : ""} next={invitedBy ? `/join/${invitedBy.invite_code}` : ""} divider="or sign up with email" />
              <SignupForm referral={referrer ? ref : ""} org={invitedBy ? { code: invitedBy.invite_code, name: invitedBy.name } : undefined} />
            </>
          )}
        </>
      )}
      {role === "clinician" && (
        <>
          <p className="mt-6 text-sm text-slate">
            Write and sign response tickets for members in your specialty. We verify your license before your account opens; you&apos;ll see
            no member information until NutriGoal management approves you.
          </p>
          <ClinicianSignupForm />
          <p className="mt-3 text-xs text-muted">Once you&apos;re approved, you can also sign in with Google, Apple or your organization&apos;s SSO using this email.</p>
        </>
      )}
      {role === "org" && (
        <>
          <p className="mt-6 text-sm text-slate">
            Enhance your people&apos;s wellness and health by starting with nutrition, with your organization as its first champion. A
            happier, more productive workforce starts here. You&apos;ll get an invite link and a live wellness dashboard that shows only
            de-identified totals, never anyone&apos;s name or health information.{" "}
            <Link href="/enterprise#quote" className="link">Contact the NutriGoal team for a quote</Link>
          </p>
          <OrgManagerSignupForm />
        </>
      )}
      {role === "manager" && (
        <>
          <p className="mt-6 text-sm text-slate">
            For people who run NutriGoal itself: ticket routing, clinician approvals, the 48-hour promise, finance and organizations.{" "}
            {hasActiveManager()
              ? "These accounts are approved by existing NutriGoal management before they open."
              : "NutriGoal has no management account yet, so this first one opens right away as the owner."}
          </p>
          <ManagerSignupForm owner={!hasActiveManager()} />
        </>
      )}
    </>
  );
}
