import Link from "next/link";
import type { Metadata } from "next";
import { Logo } from "@/components/Logo";
import { ExpertMatcher } from "@/components/ExpertMatcher";
import { STATE_OPTIONS } from "@/lib/licensing";
import { PRICES, money } from "@/lib/domain";

export const metadata: Metadata = {
  title: "Find your nutrition expert",
  description: "Answer five quick questions and see the kind of NutriGoal physician or dietitian you'd be matched with, or where to find specialized care.",
};

/** Public matcher for people deciding whether NutriGoal is right for them. */
export default function FindAnExpertPage() {
  return (
    <div className="min-h-screen bg-mist/60">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
          <Logo />
          <nav className="flex gap-5 text-sm">
            <Link href="/" className="link">Home</Link>
            <Link href="/#pricing" className="link">Pricing</Link>
            <Link href="/signup" className="link">Get started</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-12">
        <div className="max-w-3xl" data-reveal>
          <div className="eyebrow">Find your expert</div>
          <h1 className="font-display mt-2 text-4xl leading-tight">The right clinician for your goal</h1>
          <p className="mt-3 text-slate">
            Dietitians match people by specialty, language, how they pay and whether they want to meet in person. So do we. Answer five quick questions to see who
            you&apos;d work with on NutriGoal. If someone else would serve you better, we&apos;ll tell you where to look.
          </p>
        </div>
        <div className="mt-8">
          <ExpertMatcher states={STATE_OPTIONS} ticketPrice={money(PRICES.ticketOneTime)} monthlyPrice={money(PRICES.subscriptionMonthly)} />
        </div>
      </main>
    </div>
  );
}
