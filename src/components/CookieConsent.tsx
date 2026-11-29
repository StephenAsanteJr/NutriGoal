"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

// Members only: rendered inside the member layout. Essential cookies need no consent; analytics
// cookies are set only after the member chooses "Accept analytics" (see the Cookie Policy).
const CONSENT = "ng_consent";
const VISITOR = "ng_aid";
const YEAR = 60 * 60 * 24 * 365;

const read = (name: string) => (typeof document === "undefined" ? null : document.cookie.split("; ").find((c) => c.startsWith(`${name}=`))?.split("=")[1] ?? null);
const write = (name: string, value: string, maxAge: number) => {
  document.cookie = `${name}=${value}; Max-Age=${maxAge}; Path=/; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
};
const gpc = () => typeof navigator !== "undefined" && (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;

export function setAnalyticsChoice(accept: boolean) {
  write(CONSENT, accept && !gpc() ? "analytics" : "essential", YEAR);
  if (accept && !gpc()) {
    if (!read(VISITOR)) write(VISITOR, crypto.randomUUID(), YEAR);
  } else {
    write(VISITOR, "", 0);
    fetch("/api/analytics", { method: "DELETE" }).catch(() => {});
  }
  window.dispatchEvent(new Event("ng-consent"));
}

export const analyticsChoice = () => read(CONSENT);

/** Banner (until the member chooses) plus the page-view beacon (only with consent). */
export function CookieConsent() {
  const path = usePathname();
  const [choice, setChoice] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    const sync = () => setChoice(read(CONSENT));
    sync();
    window.addEventListener("ng-consent", sync);
    return () => window.removeEventListener("ng-consent", sync);
  }, []);
  useEffect(() => {
    if (choice !== "analytics" || gpc() || !read(VISITOR)) return;
    const body = JSON.stringify({ path });
    if (!navigator.sendBeacon?.("/api/analytics", new Blob([body], { type: "application/json" }))) {
      fetch("/api/analytics", { method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true }).catch(() => {});
    }
  }, [path, choice]);

  if (choice !== null) return null;
  return (
    <div role="dialog" aria-label="Cookie choices" className="fixed inset-x-3 bottom-20 z-50 mx-auto max-w-2xl rounded-[6px] border border-line bg-white p-4 shadow-xl md:bottom-4 print:hidden">
      <p className="text-sm text-slate">
        <strong className="text-ink">Cookies.</strong> We use essential cookies to keep you signed in. With your permission we also use a
        first-party analytics cookie so NutriGoal can see which pages members use and improve them. No ads, nothing you type, no health
        values. <Link href="/legal/cookies" className="link">Cookie Policy</Link>
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="btn-primary !px-4 !py-2 text-sm" onClick={() => setAnalyticsChoice(true)}>Accept analytics</button>
        <button type="button" className="btn-outline !px-4 !py-2 text-sm" onClick={() => setAnalyticsChoice(false)}>Essential only</button>
      </div>
    </div>
  );
}

/** Membership → Settings: see and change the analytics choice. */
export function CookieSettings() {
  const [choice, setChoice] = useState<string | null>(null);
  useEffect(() => {
    const sync = () => setChoice(read(CONSENT));
    sync();
    window.addEventListener("ng-consent", sync);
    return () => window.removeEventListener("ng-consent", sync);
  }, []);
  const on = choice === "analytics";
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-slate">
        Analytics cookies are <strong className={on ? "text-bcg-deep" : "text-ink"}>{on ? "on" : "off"}</strong>.{" "}
        {on ? "Turning them off deletes the analytics cookie and the page history linked to your account." : "Essential cookies keep you signed in either way."}
        {gpc() && " Your browser's Global Privacy Control is on, so analytics stay off."}
      </p>
      <button type="button" className="btn-outline !py-2 text-sm" onClick={() => setAnalyticsChoice(!on)} disabled={!on && gpc()}>
        {on ? "Turn analytics off" : "Turn analytics on"}
      </button>
    </div>
  );
}
