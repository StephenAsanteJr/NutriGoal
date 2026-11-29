import type { Metadata } from "next";
import { requireOrgManager } from "@/lib/auth";
import { getOrgForManager } from "@/lib/org-wellness";
import { tierById } from "@/lib/enterprise";
import { TierCards } from "@/components/enterprise/TierCards";
import { QuoteButton } from "@/components/ContactForm";

export const metadata: Metadata = { title: "Enterprise plan" };

const STATUS = { pilot: "Pilot", active: "Active contract", paused: "Paused" } as const;

export default async function OrgPlan() {
  const user = await requireOrgManager();
  const org = getOrgForManager(user.id);
  if (!org) return null;
  const tier = tierById(org.plan);
  const prefill = { name: user.name, email: user.email, organization: org.name, details: `We're on the ${tier.name} plan (${org.eligible_count.toLocaleString()} people eligible) and would like a quote.` };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow">Enterprise plan</div>
          <h1 className="font-display text-4xl">{tier.name} plan</h1>
          <p className="mt-1 max-w-3xl text-sm text-slate">
            {STATUS[org.status as keyof typeof STATUS] ?? org.status} · {org.eligible_count.toLocaleString()} people eligible. Pricing is set in your quote
            from the NutriGoal team; to get one, or to change plans, contact us below.
          </p>
        </div>
        <QuoteButton prefill={prefill} />
      </header>
      <TierCards current={org.plan} />
      <section className="card flex flex-wrap items-center gap-4 p-5">
        <p className="flex-1 text-sm text-slate">
          <strong className="text-ink">Contact the NutriGoal team for a quote.</strong> We&apos;ll confirm pricing, your contract term and any
          integrations (SSO, eligibility files, HRIS) in writing before anything is billed.
        </p>
        <QuoteButton prefill={prefill} />
      </section>
    </div>
  );
}
