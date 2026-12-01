"use client";

import { useActionState, useState } from "react";
import { replyMiniRequestAction, type SupportState } from "@/actions/support";
import { Alert } from "@/components/ui";

export function ReplyForm({ requestId, physician }: { requestId: string; physician: boolean }) {
  const [state, action, pending] = useActionState<SupportState, FormData>(replyMiniRequestAction, undefined);
  const [text, setText] = useState("");
  const [seenAt, setSeenAt] = useState<number | undefined>(undefined);
  if (state?.at && state.at !== seenAt) {
    setSeenAt(state.at);
    setText("");
  }
  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="request_id" value={requestId} />
      {state?.error && <Alert>{state.error}</Alert>}
      {state?.ok && <Alert tone="good">{state.ok}</Alert>}
      <label htmlFor={`reply-${requestId}`} className="sr-only">Reply</label>
      <textarea
        id={`reply-${requestId}`}
        name="body"
        rows={3}
        maxLength={2000}
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="input text-sm"
        placeholder={physician ? "Physician reply: what the member should do, and whether to contact their own doctor or seek care…" : "A short, practical answer tied to their plan…"}
      />
      <button className="btn-primary !py-2 text-sm" disabled={pending || text.trim().length < 2}>
        {pending ? "Sending…" : physician ? "Send physician reply" : "Send reply"}
      </button>
    </form>
  );
}
