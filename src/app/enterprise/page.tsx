import Link from "next/link";
import type { Metadata } from "next";
import { Logo } from "@/components/Logo";
import { MIN_GROUP } from "@/lib/enterprise";
import { TierCards } from "@/components/enterprise/TierCards";
import { QuoteButton } from "@/components/ContactForm";
import { IconBadge, type IconName } from "@/components/art/Icons";
import { Scene } from "@/components/scene/Scene";
import { OrgArt } from "@/components/art/OrgArt";

export const metadata: Metadata = {
  title: "NutriGoal for organizations",
  description: "Enhance employee wellness by starting with nutrition. Be the first champion of your people's health through NutriGoal for a happier, more productive workforce. Contact the NutriGoal team for a quote.",
};

const STEPS = [
  ["Set up", "Create your organization account and get an invite link. No employee list needed."],
  ["Invite", "Share the link. People join on their own and build a private profile."],
  ["Care", "Members send goal tickets; licensed clinicians write and sign plans within 48 hours."],
  ["Report", `You see de-identified totals for groups of ${MIN_GROUP}+: who's getting closer to or straying from their goals, never who.`],
];

/** Public: enterprise plans, the interactive cost rundown, and how the reporting protects members. */
export default function Enterprise() {
  return (
    <div className="min-h-screen bg-white">
      <header className="relative overflow-hidden bg-ink text-white">
        <Scene kind="office" span={6.5} poster="/art/office.webp" className="scene-office" priority control />
        <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <Logo tone="light" suffix="For organizations" />
          <nav className="flex items-center gap-4 text-sm font-bold">
            <Link href="/login" className="hover:text-bcg-fresh">Sign in</Link>
            <QuoteButton label="Get a quote" className="btn-primary !py-2" />
          </nav>
        </div>
        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-6 pb-14 pt-10 lg:grid-cols-[1.25fr_1fr]">
          <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-bcg-fresh">Enterprise</div>
          <h1 className="font-display mt-3 max-w-3xl text-5xl leading-tight">Better workforce health starts with nutrition, and with you</h1>
          <p className="mt-4 max-w-2xl text-white/90">
            Enhance employee wellness and health by first targeting what everything else is built on: what people eat. Through NutriGoal, your
            organization becomes the first champion of your people&apos;s nutrition, with plans written by licensed physicians and dietitians.
            The result: a happier, healthier, more productive workforce.
          </p>
          <p className="mt-3 max-w-2xl text-sm text-white/80">You see de-identified progress. You never see a name, a weight or a diagnosis.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <QuoteButton />
            <Link href="/signup?role=org" className="btn-outline !border-white/40 !bg-transparent !text-white hover:!bg-white/10">Open an organization account</Link>
          </div>
          </div>
          <div className="mx-auto w-full max-w-[460px]" data-reveal style={{ ["--d" as string]: "150ms" }}>
            <OrgArt className="h-auto w-full" />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-14 px-6 py-12">
        <section>
          <div className="eyebrow">Why start with nutrition</div>
          <h2 className="font-display mt-2 max-w-3xl text-4xl leading-tight">Lead the way on wellness by starting where health starts</h2>
          <div className="mt-6 grid grid-cols-1 gap-px overflow-hidden rounded-[3px] border border-line bg-line md:grid-cols-3">
            {[
              ["Nutrition is the foundation", "Energy, focus, sleep, mood and long-term health all start with what people eat. Better nutrition makes every other wellness effort work better."],
              ["Your organization leads", "Be the first champion of your people's health. Offering expert, personal nutrition guidance shows them you're investing in them, not just their output."],
              ["A happier, more productive workforce", "People who feel better bring more energy and focus to work. Watch your population move toward their own goals in de-identified reports."],
            ].map(([t, b], i) => (
              <div key={t} className="group bg-white p-6" data-reveal style={{ ["--d" as string]: `${i * 120}ms` }}>
                <IconBadge name={(["bowl", "trophy", "chart"] as IconName[])[i]} tone={i === 1 ? "red" : "green"} />
                <div className={`font-display mt-4 text-2xl leading-snug ${i === 1 ? "text-bain" : "text-bcg-deep"}`}>{t}</div>
                <p className="mt-2 text-sm text-slate">{b}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="eyebrow">How it works</div>
          <ol className="mt-4 grid grid-cols-1 gap-px overflow-hidden rounded-[3px] bg-line md:grid-cols-4">
            {STEPS.map(([t, b], i) => (
              <li key={t} className="group bg-white p-5" data-reveal style={{ ["--d" as string]: `${i * 110}ms` }}>
                <div className="flex items-center justify-between">
                  <IconBadge name={(["building", "send", "stethoscope", "chart"] as IconName[])[i]} tone={i % 2 ? "red" : "green"} />
                  <span className={`font-display text-2xl ${i % 2 ? "text-bain/40" : "text-bcg-deep/40"}`}>0{i + 1}</span>
                </div>
                <div className="mt-4 font-bold">{t}</div>
                <p className="mt-1 text-sm text-slate">{b}</p>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <div className="eyebrow">Plans</div>
          <h2 className="font-display mt-2 text-4xl">Plans sized to your organization</h2>
          <p className="mb-6 mt-2 max-w-3xl text-sm text-slate">
            Pricing depends on how many people you offer NutriGoal to, how many join and the integrations you need, so every organization gets
            its own quote. Most start with a 90-day pilot.
          </p>
          <TierCards />
          <div className="mt-6 flex flex-wrap items-center gap-4 rounded-[3px] border border-line bg-mist p-5">
            <p className="flex-1 text-sm text-slate">
              <strong className="text-ink">Contact the NutriGoal team for a quote.</strong> Share your name, email, organization and anything
              that helps us prepare it.
            </p>
            <QuoteButton />
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <div className="eyebrow">Double-blind reporting</div>
            <h2 className="font-display mt-2 text-4xl leading-tight">Organizational wellness without anyone&apos;s medical information</h2>
            <p className="mt-3 text-sm text-slate">
              Reports are computed on NutriGoal&apos;s servers from members who chose to join, and only group totals leave. The clinician writing a
              plan is never told who sponsors the member.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-px overflow-hidden rounded-[3px] border border-line bg-line sm:grid-cols-2">
            {[
              ["You see", "Enrollment, activity, a 0–100 wellness index, and the share of people getting closer to, holding or straying from their own goals, month by month."],
              ["You never see", "Names, emails, weights, labs, conditions, medications, goals, tickets, plans or any individual row."],
              [`Groups under ${MIN_GROUP}`, `Any view covering fewer than ${MIN_GROUP} people is withheld, and shares are rounded to the nearest 5%.`],
              ["Clinicians never see", "Which organization, if any, sponsors a member. Care is the same either way."],
            ].map(([t, b], i) => (
              <div key={t} className="group flex gap-3 bg-white p-5" data-reveal style={{ ["--d" as string]: `${i * 100}ms` }}>
                <IconBadge name={(["chart", "lock", "users", "shield"] as IconName[])[i]} tone={i === 1 || i === 3 ? "red" : "green"} size="sm" />
                <div>
                <div className={`text-sm font-bold ${i === 1 || i === 3 ? "text-bain" : "text-bcg-deep"}`}>{t}</div>
                <p className="mt-1 text-sm text-slate">{b}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="card flex flex-wrap items-center justify-between gap-4 bg-ink p-8 text-white">
          <div>
            <h2 className="font-display text-3xl">Be your people&apos;s first nutrition champion</h2>
            <p className="mt-1 text-sm text-white/75">Get a quote, or open an organization account now to see the portal with a sample preview.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <QuoteButton label="Get a quote" />
            <Link href="/signup?role=org" className="btn-outline !border-white/40 !bg-transparent !text-white hover:!bg-white/10">Open an account</Link>
          </div>
        </section>
      </main>
    </div>
  );
}
