import { Scene } from "@/components/scene/Scene";
import { Logo, LogoLockup } from "@/components/Logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 min-h-screen lg:grid-cols-[1fr_1.1fr]">
      <aside className="relative hidden overflow-hidden bg-ink p-12 text-white lg:flex lg:flex-col">
        <Scene kind="valley" view="panel" plane poster="/art/panel.webp" className="scene-panel" priority control />
        <div className="relative"><Logo tone="light" /></div>
        <div className="relative mt-auto max-w-md">
          <p className="font-display text-3xl leading-snug">Real words from real people who know what they&apos;re doing.</p>
          <p className="mt-4 text-sm text-white/85">
            Plans written and signed by physicians and registered dietitians, using methods proven in practice. No AI slop. Self-healthcare
            for people short on time, not on ambition.
          </p>
        </div>
      </aside>
      <main className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <LogoLockup width={190} />
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
