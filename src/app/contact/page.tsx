import Link from "next/link";
import type { Metadata } from "next";
import { Logo } from "@/components/Logo";
import { ContactUsForm } from "@/components/ContactForm";
import { IconBadge, type IconName } from "@/components/art/Icons";

export const metadata: Metadata = { title: "Contact us" };

const SUBJECT: Record<string, string> = {
  privacy: "Privacy or data request",
  legal: "Legal notice",
  clinician: "Question about joining as a clinician",
  quote: "Enterprise quote",
};

/** Public Contact Us page: name, email, subject line and message. */
export default async function Contact(props: PageProps<"/contact">) {
  const sp = await props.searchParams;
  const topic = typeof sp.topic === "string" && sp.topic in { ...SUBJECT, general: "" } ? sp.topic : "general";
  return (
    <div className="min-h-screen bg-mist/60">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
          <Logo />
          <nav className="flex gap-5 text-sm">
            <Link href="/" className="link">Home</Link>
            <Link href="/legal" className="link">Terms and policies</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto grid max-w-5xl grid-cols-1 gap-8 px-6 py-12 lg:grid-cols-[1fr_1.4fr]">
        <div data-reveal>
          <div className="eyebrow">Contact us</div>
          <h1 className="font-display mt-2 text-4xl leading-tight">We&apos;d love to hear from you</h1>
          <p className="mt-3 text-sm text-slate">Questions about NutriGoal, your account, privacy or partnering with us. The team usually replies within two business days.</p>
          <ul className="mt-6 space-y-4 text-sm">
            {([
              ["chat", "Questions and feedback", "Anything about tickets, plans, memberships or the app."],
              ["shield", "Privacy and your data", "Access, export or delete your information."],
              ["building", "Organizations", "Interested in offering NutriGoal to your people? Ask for a quote."],
            ] as [IconName, string, string][]).map(([icon, t, b], i) => (
              <li key={t} className="group flex gap-3">
                <IconBadge name={icon} tone={i === 1 ? "red" : "green"} size="sm" />
                <div>
                  <div className="font-bold text-ink">{t}</div>
                  <div className="text-slate">{b}</div>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-6 rounded-[3px] border border-alert/30 bg-alert-tint px-4 py-3 text-xs text-alert">
            Medical emergency? Call 911 or your local emergency number. NutriGoal can&apos;t respond to emergencies.
          </p>
        </div>
        <div className="card p-6 sm:p-8" data-reveal style={{ ["--d" as string]: "120ms" }}>
          <ContactUsForm key={topic} topic={topic} subject={SUBJECT[topic] ?? ""} />
        </div>
      </main>
    </div>
  );
}
