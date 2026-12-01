"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { submitContact, type ContactState } from "@/actions/contact";
import { Alert, Field } from "./ui";
import { IconBadge } from "./art/Icons";

type Prefill = { name?: string; email?: string; organization?: string; details?: string };

const TOPIC_OPTIONS = [
  ["general", "General question"],
  ["quote", "Enterprise quote"],
  ["privacy", "Privacy or my data"],
  ["legal", "Legal notice"],
  ["clinician", "Clinician question"],
] as const;

/** One form for quote requests and messages to NutriGoal. With `topic` fixed, the topic menu is hidden. */
export function ContactForm({ topic, initialTopic, prefill = {}, onDone }: { topic?: string; initialTopic?: string; prefill?: Prefill; onDone?: () => void }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(submitContact, undefined);
  const [chosen, setChosen] = useState(topic ?? initialTopic ?? "general");
  const quote = chosen === "quote";
  const fe = state?.fieldErrors ?? {};
  if (state?.ok) {
    return (
      <div className="space-y-3">
        <Alert tone="good">
          {quote ? "Thanks. The NutriGoal team will reach out with a quote, usually within two business days." : "Thanks. The NutriGoal team will get back to you soon."}
        </Alert>
        {onDone && <button type="button" className="btn-outline" onClick={onDone}>Close</button>}
      </div>
    );
  }
  return (
    <form action={action} className="space-y-4" noValidate>
      {state?.error && <Alert>{state.error}</Alert>}
      {topic ? (
        <input type="hidden" name="topic" value={topic} />
      ) : (
        <Field label="What's this about?" name="topic">
          <select id="topic" name="topic" className="input" value={chosen} onChange={(e) => setChosen(e.target.value)}>
            {TOPIC_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </Field>
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Name" name="name" error={fe.name}>
          <input id="name" name="name" autoComplete="name" defaultValue={prefill.name} className="input" aria-invalid={!!fe.name} />
        </Field>
        <Field label={quote ? "Work email" : "Email"} name="email" error={fe.email}>
          <input id="email" name="email" type="email" autoComplete="email" defaultValue={prefill.email} className="input" aria-invalid={!!fe.email} />
        </Field>
      </div>
      <Field label={quote ? "Organization" : "Organization (optional)"} name="organization" error={fe.organization}>
        <input id="organization" name="organization" autoComplete="organization" defaultValue={prefill.organization} className="input" aria-invalid={!!fe.organization} />
      </Field>
      <Field
        label={quote ? "Additional information" : "Message"}
        name="details"
        error={fe.details}
        hint={quote ? "Optional: how many people you'd offer NutriGoal to, timing, goals, or anything else that helps us prepare your quote." : undefined}
      >
        <textarea id="details" name="details" rows={5} defaultValue={prefill.details} className="input" aria-invalid={!!fe.details} />
      </Field>
      <div className="hidden" aria-hidden>
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <p className="text-xs text-muted">
        We use these details only to respond to you. See the <Link href="/legal/privacy" className="underline">Privacy Policy</Link>. Please don&apos;t include health information here.
      </p>
      <button className="btn-primary w-full !py-3" disabled={pending}>{pending ? "Sending…" : quote ? "Request a quote" : "Send"}</button>
    </form>
  );
}

/** Contact Us: name, email, subject line and message. */
export function ContactUsForm({ topic = "general", subject = "" }: { topic?: string; subject?: string }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(submitContact, undefined);
  const fe = state?.fieldErrors ?? {};
  if (state?.ok) {
    return (
      <div className="py-6 text-center">
        <IconBadge name="send" size="lg" className="ng-drift mb-3" />
        <p className="font-display text-2xl">Message sent</p>
        <p className="mt-1 text-sm text-slate">Thanks for reaching out. The NutriGoal team usually replies within two business days.</p>
      </div>
    );
  }
  return (
    <form action={action} className="space-y-4" noValidate>
      {state?.error && <Alert>{state.error}</Alert>}
      <input type="hidden" name="form" value="contact" />
      <input type="hidden" name="topic" value={topic} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Name" name="name" error={fe.name}>
          <input id="name" name="name" autoComplete="name" className="input" aria-invalid={!!fe.name} />
        </Field>
        <Field label="Email" name="email" error={fe.email}>
          <input id="email" name="email" type="email" autoComplete="email" className="input" aria-invalid={!!fe.email} />
        </Field>
      </div>
      <Field label="Subject" name="subject" error={fe.subject}>
        <input id="subject" name="subject" defaultValue={subject} maxLength={150} className="input" aria-invalid={!!fe.subject} />
      </Field>
      <Field label="Message" name="details" error={fe.details}>
        <textarea id="details" name="details" rows={6} maxLength={4000} className="input" aria-invalid={!!fe.details} />
      </Field>
      <div className="hidden" aria-hidden>
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <p className="text-xs text-muted">
        We use these details only to reply to you (<Link href="/legal/privacy" className="underline">Privacy Policy</Link>). Please don&apos;t include health information here.
      </p>
      <button className="btn-primary w-full !py-3" disabled={pending}>{pending ? "Sending…" : "Send message"}</button>
    </form>
  );
}

/** "Contact the NutriGoal team for a quote": a button that opens the quote form in a sheet. */
export function QuoteButton({ label = "Contact the NutriGoal team for a quote", className = "btn-primary", prefill }: { label?: string; className?: string; prefill?: Prefill }) {
  const ref = useRef<HTMLDialogElement>(null);
  // Opens straight away when the page is visited at #quote (e.g. from "Contact us for a quote" links).
  const [open, setOpen] = useState(() => typeof window !== "undefined" && window.location.hash === "#quote");
  const [key, setKey] = useState(0);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <>
      <button type="button" className={className} onClick={() => { setKey((k) => k + 1); setOpen(true); }}>{label}</button>
      <dialog
        ref={ref}
        onClose={() => setOpen(false)}
        onClick={(e) => { if (e.target === ref.current) setOpen(false); }}
        className="m-0 ml-auto h-full max-h-none w-full max-w-lg bg-white p-0 text-ink backdrop:bg-ink/50 sm:rounded-l-[6px]"
        aria-labelledby="quote-title"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
            <div>
              <div className="eyebrow">Enterprise</div>
              <h2 id="quote-title" className="font-display mt-1 text-3xl">Get a quote</h2>
              <p className="mt-1 text-sm text-slate">Pricing is tailored to each organization. Tell us who you are and the NutriGoal team will reach out.</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} className="rounded-full p-2 text-slate hover:bg-mist" aria-label="Close">✕</button>
          </div>
          <div className="flex-1 overflow-y-auto px-6 py-5">
            <ContactForm key={key} topic="quote" prefill={prefill} onDone={() => setOpen(false)} />
          </div>
        </div>
      </dialog>
    </>
  );
}
