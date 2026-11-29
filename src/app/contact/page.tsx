import Link from "next/link";
import type { Metadata } from "next";
import { Logo } from "@/components/Logo";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = { title: "Contact NutriGoal" };

/** Public contact page: questions, privacy requests, legal notices and enterprise quotes. */
export default async function Contact(props: PageProps<"/contact">) {
  const sp = await props.searchParams;
  const topic = typeof sp.topic === "string" && ["quote", "general", "privacy", "legal", "clinician"].includes(sp.topic) ? sp.topic : undefined;
  return (
    <div className="min-h-screen bg-mist/60">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-6">
          <Logo />
          <Link href="/legal" className="link text-sm">Terms and policies</Link>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-10">
        <div className="eyebrow">Contact</div>
        <h1 className="font-display mt-2 text-4xl">Contact the NutriGoal team</h1>
        <p className="mt-2 text-sm text-slate">
          Questions, privacy and data requests, legal notices or an enterprise quote. For a medical emergency, call 911 or your local emergency
          number; NutriGoal can&apos;t help with emergencies.
        </p>
        <div className="card mt-6 p-6">
          <ContactForm key={topic ?? "general"} initialTopic={topic} />
        </div>
      </main>
    </div>
  );
}
