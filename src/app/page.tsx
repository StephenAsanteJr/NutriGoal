import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo, LogoLockup } from "@/components/Logo";
import { getCurrentUser, homeFor } from "@/lib/auth";
import { PRICES, SUPPORT_PACK, money } from "@/lib/domain";
import { Icon, IconBadge, type IconName } from "@/components/art/Icons";
import { HeroArt } from "@/components/art/HeroArt";
import { GoalGuide, GuideLauncherButton } from "@/components/GoalGuide";

const STEPS = [
  { n: "01", icon: "person" as IconName, title: "Build your profile", body: "Enter your health data or upload your latest checkup report. We turn it into a physical build and biometric card." },
  { n: "02", icon: "ticket" as IconName, title: "Open a goal ticket", body: "One goal at a time: what you eat, what gets in the way, and the exact target you want to hit." },
  { n: "03", icon: "card" as IconName, title: "Pay per ticket or join", body: `${money(PRICES.ticketOneTime)} for your first ticket each month, or a membership with a ticket every month plus ongoing Support Pack counseling.` },
  { n: "04", icon: "chat" as IconName, title: "A clinician writes back", body: "Plain rules route your ticket to a matched physician or dietitian. They read it and write your plan." },
  { n: "05", icon: "clipboard" as IconName, title: "Follow 5–6 clear steps", body: "A concise recommendation up top and 5–6 action steps, each with a timeframe, within 48 hours." },
];

const BENEFIT_ICON: Record<string, IconName> = { Cost: "coin", Human: "person", Personalization: "sliders", Privacy: "lock", "On-demand": "phone" };

// "Benefits of NutriGoal": plain-language comparisons, two lines or less per point.
const BENEFITS: { title: string; points: [string, string][] }[] = [
  {
    title: "NutriGoal vs. a traditional nutritionist",
    points: [
      ["Cost", `${money(PRICES.ticketOneTime)} for a plan, or ${money(PRICES.subscriptionMonthly)} a month. Private nutritionists often charge $75 to $150 or more per visit.`],
      ["Human", "A licensed doctor or registered dietitian writes and signs every plan, just like a visit, minus the waiting room."],
      ["Personalization", "Your plan is built around your body, your goal, the foods your culture loves and how you really live."],
      ["Privacy", "Share what you choose, from home. Your information is never sold, and your employer never sees it."],
      ["On-demand", "Send your goal any time, day or night, and get your written plan within 48 hours. No appointments."],
    ],
  },
  {
    title: "NutriGoal vs. general healthcare and checkups",
    points: [
      ["Cost", "One clear price up front. No copays, surprise bills or insurance paperwork."],
      ["Human", "A clinician focuses on your one nutrition goal, instead of fitting food into a quick yearly checkup."],
      ["Personalization", "Step-by-step changes and everyday foods you'll actually eat, not a one-line \"eat healthier\"."],
      ["Privacy", "Your plan stays between you and your clinician, away from your workplace and away from ads."],
      ["On-demand", "Ask when a question comes up, not once a year. Check in and track progress whenever you like."],
    ],
  },
];

export default async function Landing() {
  const user = await getCurrentUser();
  if (user) redirect(homeFor(user));

  return (
    <div className="relative flex min-h-screen flex-col">
      <header className="absolute inset-x-0 top-0 z-10">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
          <Logo tone="light" />
          <nav className="flex items-center gap-6 text-sm font-bold text-white">
            <a href="#why" className="hidden hover:text-bcg-fresh sm:inline">Why NutriGoal</a>
            <a href="#how" className="hidden hover:text-bcg-fresh sm:inline">How it works</a>
            <a href="#benefits" className="hidden hover:text-bcg-fresh sm:inline">Benefits</a>
            <a href="#pricing" className="hidden hover:text-bcg-fresh sm:inline">Pricing</a>
            <a href="#join" className="hidden hover:text-bcg-fresh sm:inline">Join</a>
            <a href="#partners" className="hidden hover:text-bcg-fresh sm:inline">Partners</a>
            <Link href="/enterprise" className="hidden hover:text-bcg-fresh sm:inline">For organizations</Link>
            <Link href="/find-an-expert" className="hidden hover:text-bcg-fresh sm:inline">Find your expert</Link>
            <Link href="/contact" className="hidden hover:text-bcg-fresh sm:inline">Contact</Link>
            <Link href="/login" className="hover:text-bcg-fresh">Sign in</Link>
            <Link href="/signup" className="btn-primary !py-2">Get started</Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-ink pb-24 pt-40 text-white">
        <svg className="pointer-events-none absolute -right-40 -top-24 h-[720px] w-[720px] opacity-30" viewBox="0 0 400 400" aria-hidden>
          {/* Alternating BCG green and Bain red rings */}
          {[
            [190, "#21BF61"],
            [150, "#CC0000"],
            [110, "#96F878"],
            [70, "#CC0000"],
          ].map(([r, c]) => (
            <circle key={r} cx="200" cy="200" r={r} fill="none" stroke={c as string} strokeWidth="1" />
          ))}
        </svg>
        <div className="relative mx-auto grid grid-cols-1 max-w-7xl gap-12 px-6 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-bcg-fresh">Real people. Proven methods. No AI slop.</div>
            <h1 className="font-display mt-5 text-5xl leading-[1.05] sm:text-6xl">
              Nutrition answers,
              <br />
              by the ticket.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-white/80">
              Send in one nutrition goal at a time. A licensed physician, dietitian or nutritionist reads it and writes back a plan in
              their own words, using methods they&apos;ve already proven in practice, within 48 hours.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/signup" className="btn-primary !px-7 !py-3 text-base">Create your free account</Link>
              <a href="#how" className="btn !border !border-white/40 !px-7 !py-3 text-base text-white hover:bg-white/10">See how it works</a>
            </div>
            <p className="mt-4 text-xs text-white/50">Free to sign up and build your profile. Pay only when you send a ticket.</p>
          </div>

          <div className="relative mx-auto w-full max-w-[440px] lg:max-w-none" data-reveal style={{ ["--d" as string]: "150ms" }}>
            <HeroArt className="h-auto w-full max-w-[520px]" />
          </div>
        </div>
        <div className="relative mx-auto mt-14 max-w-7xl px-6">
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[3px] bg-white/15 md:grid-cols-4">
            {([
              ["clock", "48 hrs", "to a written plan from a real clinician"],
              ["clipboard", "5–6", "actionable steps, each with a timeframe"],
              ["coin", money(PRICES.ticketOneTime), "first ticket each month vs. $75–150 for a dietitian visit"],
              ["stethoscope", "0", "AI-written plans: a credentialed person writes and signs every one"],
            ] as [IconName, string, string][]).map(([icon, k, v], i) => (
              <div key={k} className="group bg-ink/80 p-6" data-reveal style={{ ["--d" as string]: `${i * 90}ms` }}>
                <IconBadge name={icon} tone="dark" size="sm" />
                <div className="font-display mt-3 text-4xl text-white">{k}</div>
                <div className="mt-1 text-sm text-white/70">{v}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Value proposition */}
      <section id="why" className="border-b border-line bg-white py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-6 lg:grid-cols-[1fr_1.5fr]">
          <div>
            <div className="eyebrow">Why NutriGoal</div>
            <h2 className="font-display mt-3 text-4xl leading-tight">Real words from real people who know what they&apos;re doing</h2>
            <p className="mt-4 text-slate">
              The internet is full of AI-generated meal plans and recycled advice. We deliberately don&apos;t rely on it. Every plan comes from a
              physician, dietitian or nutritionist, and every method they recommend has been proven and tested before it&apos;s passed on to
              you.
            </p>
            <p className="mt-4 text-sm text-slate">
              Where we use software, it handles logistics (sorting your ticket, reminders, finding a store), never the advice. If a clinician
              uses a tool to tidy their wording, the plan says so.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-px overflow-hidden rounded-[3px] border border-line bg-line sm:grid-cols-3">
            {[
              ["Written by credentialed people", "MDs, registered dietitians and nutritionists read your goal and write your plan in their own words, then sign it with their name and credential."],
              ["Proven before it's passed on", "Recommendations come from methods our clinicians have used, tested and seen work in practice, backed by evidence, not trends or a chatbot's guess."],
              ["Built for busy people who invest in themselves", "For people short on time or energy but ready to invest in their nutritional health. This is self-healthcare: expert direction without weeks of research or appointments."],
            ].map(([t, b], i) => (
              <div key={t} className="group bg-white p-6" data-reveal style={{ ["--d" as string]: `${i * 120}ms` }}>
                <IconBadge name={(["stethoscope", "shield", "clock"] as IconName[])[i]} tone={i === 1 ? "red" : "green"} />
                <div className="font-display mt-4 text-2xl leading-snug text-ink">{t}</div>
                <p className="mt-3 text-sm text-slate">{b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Join as */}
      <section id="join" className="border-b border-line bg-white py-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="eyebrow">Join NutriGoal</div>
          <h2 className="font-display mt-3 text-4xl">Sign up the way you&apos;ll use it</h2>
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              ["member", "For members", "Get a written plan for one goal at a time from a physician or dietitian.", "Sign up as a member"],
              ["clinician", "For clinicians", "MDs, DOs, registered dietitians and nutritionists: answer tickets in your specialty, on your schedule.", "Apply as a clinician"],
              ["org", "For organizations", "Enhance employee wellness starting with nutrition. Be the first champion of your people's health for a happier, more productive workforce, and see only de-identified totals.", "Set up an organization"],
            ].map(([role, title, body, cta], i) => (
              <div key={role} className="group card flex flex-col p-6" data-reveal style={{ ["--d" as string]: `${i * 120}ms` }}>
                <IconBadge name={(["person", "stethoscope", "building"] as IconName[])[i]} tone={i === 1 ? "red" : "green"} />
                <div className="mt-4 font-bold">{title}</div>
                <p className="mt-2 flex-1 text-sm text-slate">{body}</p>
                <Link href={`/signup?role=${role}`} className={`mt-5 ${role === "member" ? "btn-primary" : "btn-outline"}`}>{cta}</Link>
                {role === "member" && <Link href="/signup?role=member&path=org" className="link mt-3 text-center text-sm">Joining through your employer? →</Link>}
                {role === "org" && <Link href="/enterprise#quote" className="link mt-3 text-center text-sm">Contact us for a quote →</Link>}
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted">
            Clinician accounts are license-checked and approved before they can see any member information. Organizations only ever see
            group totals. Run NutriGoal itself? <Link href="/signup?role=manager" className="underline">NutriGoal management sign-up</Link>.
          </p>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="border-b border-line py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="eyebrow">How a goal ticket works</div>
          <h2 className="font-display mt-3 max-w-3xl text-4xl leading-tight">One goal, one plan, written by a clinician who knows that kind of goal</h2>
          <ol className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-[3px] bg-line md:grid-cols-5">
            {STEPS.map((s, i) => (
              <li key={s.n} className="group relative bg-white p-6" data-reveal style={{ ["--d" as string]: `${i * 110}ms` }}>
                <div className="flex items-center justify-between">
                  <IconBadge name={s.icon} tone={i % 2 ? "red" : "green"} />
                  <span className={`font-display text-2xl ${i % 2 ? "text-bain/40" : "text-bcg-deep/40"}`}>{s.n}</span>
                </div>
                <div className="mt-4 font-bold">{s.title}</div>
                <p className="mt-2 text-sm text-slate">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Benefits */}
      <section id="benefits" className="border-b border-line bg-mist py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="eyebrow">Benefits of NutriGoal</div>
          <h2 className="font-display mt-3 max-w-3xl text-4xl leading-tight">Expert nutrition help that fits your life and your budget</h2>
          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {BENEFITS.map((b, bi) => (
              <article key={b.title} className="card p-6 sm:p-8" data-reveal style={{ ["--d" as string]: `${bi * 150}ms` }}>
                <div className="flex items-center gap-3">
                  <IconBadge name={bi ? "heart" : "bowl"} tone={bi ? "red" : "green"} />
                  <h3 className="font-display text-2xl">{b.title}</h3>
                </div>
                <ul className="mt-5 space-y-4">
                  {b.points.map(([label, text], i) => (
                    <li key={label} className="group flex gap-3">
                      <IconBadge name={BENEFIT_ICON[label] ?? "check"} tone={i % 2 ? "red" : "green"} size="sm" />
                      <p className="text-[15px] leading-snug text-slate">
                        <strong className="font-semibold text-ink">{label}:</strong> {text}
                      </p>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <p className="mt-6 text-xs text-muted">NutriGoal adds to your regular care. Keep seeing your doctor for checkups, and call 911 in an emergency.</p>
        </div>
      </section>

      {/* NutriGoal Guide */}
      <section className="border-b border-line bg-white py-16">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-6" data-reveal>
          <div className="flex max-w-2xl items-start gap-4">
            <IconBadge name="chat" size="lg" />
            <div>
              <div className="eyebrow">Not sure where to start?</div>
              <h2 className="font-display mt-2 text-3xl leading-tight">Ask the NutriGoal Guide about your goal</h2>
              <p className="mt-2 text-sm text-slate">
                Pick a nutrition or fitness goal and ask up to three questions. Our AI guide gives general pointers, then a licensed clinician
                can write a plan that&apos;s actually built for you.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <GuideLauncherButton className="btn-primary !px-7 !py-3" />
            <Link href="/find-an-expert" className="btn-outline !px-7 !py-3">Find your expert</Link>
          </div>
        </div>
        <div className="mx-auto mt-10 max-w-7xl px-6" data-reveal>
          <div className="grid grid-cols-1 gap-4 rounded-[6px] border border-line bg-mist/60 p-6 md:grid-cols-[auto_1fr_auto] md:items-center">
            <IconBadge name="person" />
            <div>
              <h3 className="text-lg font-bold">Matched like a dietitian would match you</h3>
              <p className="mt-1 text-sm text-slate">
                Specialty, language, how you pay and whether you want to meet in person. Tell us yours and we&apos;ll show the NutriGoal clinician you&apos;d work with,
                or point you to a specialist if someone else would serve you better.
              </p>
            </div>
            <Link href="/find-an-expert" className="link text-sm font-bold">Answer 5 questions →</Link>
          </div>
        </div>
      </section>

      {/* Two ways in */}
      <section className="bg-mist py-20">
        <div className="mx-auto grid grid-cols-1 max-w-7xl gap-10 px-6 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <div className="eyebrow">Your build</div>
            <h2 className="font-display mt-3 text-4xl leading-tight">Two ways to give your clinician the full picture</h2>
            <p className="mt-4 text-slate">
              Every member gets a physical build and biometric card: BMI, body fat, lean mass, daily energy needs, protein target and a
              safe timeline to your goal. Your doctor or dietitian sees the same view when they review your ticket.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="group card p-6" data-reveal>
              <IconBadge name="pencil" />
              <h3 className="mt-4 text-lg font-bold">Enter it yourself</h3>
              <p className="mt-2 text-sm text-slate">Age, height, weight, body fat, meals, calories, activity and the goal you want, with a timeframe the platform checks is safe.</p>
            </div>
            <div className="group card p-6" data-reveal style={{ ["--d" as string]: "120ms" }}>
              <IconBadge name="upload" tone="red" />
              <h3 className="mt-4 text-lg font-bold">Upload your checkup</h3>
              <p className="mt-2 text-sm text-slate">Add your latest report from a healthcare provider. We pull out labs like A1C and cholesterol, then you confirm and fill any gaps.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="eyebrow">Pricing</div>
          <h2 className="font-display mt-3 text-4xl">Pay per ticket, or join for ongoing support</h2>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            <PriceCard
              icon="ticket"
              name="Goal ticket"
              price={money(PRICES.ticketOneTime)}
              unit="first ticket each month"
              points={["One goal, one written plan", "Matched physician or dietitian", "Response within 48 hours", `More tickets that month: ${money(PRICES.ticketFollowUp)} each`]}
            />
            <PriceCard
              icon="repeat"
              featured
              name="Membership"
              price={money(PRICES.subscriptionMonthly)}
              unit="per month"
              points={["1 goal ticket every month", `Support Pack: ${SUPPORT_PACK.miniRequestsPerMonth} mini-requests a month to your nutritionist`, "Geared to diabetes, kidney health, weight, GLP-1 and more", "A physician watches for anything significant", `Extra tickets at ${money(PRICES.extraTicketMember)}`]}
            />
            <PriceCard
              icon="calendar"
              name="Membership · annual"
              price={money(PRICES.subscriptionYearly)}
              unit="per year"
              points={["Everything in Membership", `Save ${money(PRICES.subscriptionMonthly * 12 - PRICES.subscriptionYearly)} a year`, "Locks in your price for 12 months"]}
            />
          </div>
        </div>
      </section>

      {/* Partners */}
      <section id="partners" className="bg-ink py-20 text-white">
        <div className="mx-auto grid grid-cols-1 max-w-7xl gap-10 px-6 lg:grid-cols-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-bcg-fresh">Verified partner marketplace</div>
            <h2 className="font-display mt-3 text-4xl leading-tight">Grocers, retailers, pharmacies and coaches that fit your plan</h2>
            <p className="mt-4 text-white/75">
              Included for members and ticket holders: certified trainers within 5–10 miles, independent tracking-app picks, and the stores and
              pharmacies you already use. Each verified partner&apos;s license or certification is checked before they&apos;re listed.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[3px] bg-white/15">
            {([
              ["cart", "Grocers", "Plan-built carts and budget staples"],
              ["bag", "Retailers", "Tested protein, scales and prep gear"],
              ["pill", "Pharmacies", "Refill sync and walk-in lab panels"],
              ["dumbbell", "Trainers near you", "Certified trainers within 5–10 miles"],
            ] as [IconName, string, string][]).map(([icon, k, v], i) => (
              <div key={k} className="group bg-ink p-6" data-reveal style={{ ["--d" as string]: `${i * 100}ms` }}>
                <IconBadge name={icon} tone="dark" size="sm" />
                <div className="mt-3 font-bold">{k}</div>
                <div className="mt-1 text-sm text-white/70">{v}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <GoalGuide ticketPrice={money(PRICES.ticketOneTime)} monthlyPrice={money(PRICES.subscriptionMonthly)} />

      <footer className="border-t border-line py-10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 text-xs text-muted">
          <div className="flex flex-col gap-3">
            <LogoLockup width={150} />
            <nav className="flex flex-wrap gap-4 text-xs">
              <Link href="/contact" className="underline">Contact us</Link>
              <Link href="/legal" className="underline">Terms and policies</Link>
              <Link href="/enterprise" className="underline">For organizations</Link>
            </nav>
          </div>
          <p className="max-w-xl">
            NutriGoal provides general nutrition guidance from licensed clinicians. It is not emergency care and does not replace your own
            doctor. Demo build: payments are simulated.
          </p>
        </div>
      </footer>
    </div>
  );
}

function PriceCard({ name, price, unit, points, featured, icon }: { name: string; price: string; unit: string; points: string[]; featured?: boolean; icon: IconName }) {
  return (
    <div className={`group card flex flex-col p-7 ${featured ? "border-bain ring-1 ring-bain" : ""}`} data-reveal>
      <div className="flex items-start justify-between gap-3">
        <IconBadge name={icon} tone={featured ? "red" : "green"} />
        {featured && <div className="rounded-full bg-bcg-tint px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-bcg-deep">Most value</div>}
      </div>
      <div className="mt-4 font-bold">{name}</div>
      <div className="mt-3 flex items-baseline gap-2">
        <span className="font-display text-5xl">{price}</span>
        <span className="text-sm text-muted">{unit}</span>
      </div>
      <ul className="mt-6 flex-1 space-y-2.5 text-sm text-slate">
        {points.map((p) => (
          <li key={p} className="flex gap-2">
            <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-bcg-deep" />
            {p}
          </li>
        ))}
      </ul>
      <Link href="/signup" className={`mt-7 ${featured ? "btn-primary" : "btn-outline"}`}>
        Get started
      </Link>
    </div>
  );
}
