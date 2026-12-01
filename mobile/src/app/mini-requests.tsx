import { useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { Text } from "@/components/AppText";
import { useSession } from "@/lib/session";
import { useData } from "@/lib/useData";
import { C } from "@/lib/theme";
import { Body, Button, Card, ErrorText, Loading, Pill, Screen } from "@/components/UI";

type Reply = { id: string; author: string; credential: string | null; role: "nutritionist" | "physician"; body: string; at: string };
type Req = {
  id: string; body: string; createdAt: string; member: string; focus: string | null; goal: string | null; flag: "routine" | "significant" | "critical";
  flagLabel: string; flagged: boolean; reasons: string[]; answered: boolean; physicianReviewed: boolean;
  step: { ticketId: number; number: string; index: number; title: string } | null; nutritionist: string | null; physician: string | null; replies: Reply[];
  can: { reply: boolean; escalate: boolean; review: boolean };
};
type Data = { physician: boolean; manager: boolean; requests: Req[] };
type View_ = "open" | "physician" | "answered";

/** Care team: Support Pack mini-requests. Dietitians reply; physicians review anything flagged. */
export default function MiniRequests() {
  const { data, error, loading, reload } = useData<Data>("mini-requests");
  const [view, setView] = useState<View_ | null>(null);
  if (loading && !data) return <Loading />;
  if (!data) return <Screen><ErrorText>{error}</ErrorText></Screen>;
  const needsPhysician = (r: Req) => r.flagged && !r.physicianReviewed;
  const lists: Record<View_, Req[]> = { open: data.requests.filter((r) => !r.answered), physician: data.requests.filter(needsPhysician), answered: data.requests.filter((r) => r.answered) };
  const current = view ?? (data.physician ? "physician" : "open");
  return (
    <Screen>
      <Body muted>
        {data.manager ? "Every Support Pack mini-request." : data.physician ? "Your members and anything flagged significant or critical. Reply or mark reviewed." : "Short questions from your Support Pack members. Reply within 24 hours; send anything medical to the physician."}
      </Body>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginVertical: 8 }}>
        {(
          [
            ["open", "Waiting"],
            ["physician", "Needs a physician"],
            ["answered", "Answered"],
          ] as [View_, string][]
        ).map(([id, label]) => (
          <Pressable key={id} onPress={() => setView(id)} style={{ borderRadius: 999, borderWidth: 1, borderColor: current === id ? C.ink : C.line, backgroundColor: current === id ? C.ink : C.white, paddingHorizontal: 12, paddingVertical: 6 }}>
            <Text style={{ color: current === id ? C.white : C.slate, fontWeight: "800", fontSize: 13 }}>
              {label} {lists[id].length}
            </Text>
          </Pressable>
        ))}
      </View>
      {lists[current].length === 0 ? <Body muted>Nothing here right now.</Body> : lists[current].map((r) => <Item key={r.id} r={r} physician={data.physician} onDone={reload} />)}
    </Screen>
  );
}

function Item({ r, physician, onDone }: { r: Req; physician: boolean; onDone: () => void }) {
  const { call } = useSession();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const act = async (what: "reply" | "escalate" | "review") => {
    setBusy(what);
    setMsg(null);
    try {
      await call(`mini-requests/${r.id}/${what}`, what === "reply" ? { body: text } : {});
      setText("");
      onDone();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Couldn't save. Try again.");
    } finally {
      setBusy(null);
    }
  };
  return (
    <Card tone={r.flag === "critical" ? "alert" : undefined}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 6 }}>
        {r.flagged && <Pill label={r.flagLabel} tone="alert" />}
        {r.physicianReviewed && <Pill label="Physician reviewed" tone="good" />}
        <Pill label={r.answered ? "Answered" : "Open"} tone={r.answered ? "good" : "warn"} />
      </View>
      <Text style={{ fontWeight: "800", color: C.ink }}>{r.member}</Text>
      <Text style={{ color: C.muted, fontSize: 12 }}>
        {r.focus ?? "Support Pack"}
        {r.goal ? ` · “${r.goal}”` : ""} · {new Date(r.createdAt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
      </Text>
      {r.reasons.length > 0 && <Text style={{ color: C.red, fontWeight: "700", fontSize: 12, marginTop: 4 }}>Flagged for: {r.reasons.join(", ")}</Text>}
      {r.step && <Text style={{ color: C.slate, fontSize: 12, marginTop: 4 }}>About {r.step.number} step {r.step.index}: {r.step.title}</Text>}
      <Body>{r.body}</Body>
      {r.replies.map((x) => (
        <View key={x.id} style={{ marginTop: 8, padding: 10, borderRadius: 8, backgroundColor: x.role === "physician" ? C.redTint : C.greenTint }}>
          <Text style={{ fontWeight: "800", color: C.ink, fontSize: 12 }}>{x.author}{x.credential ? `, ${x.credential}` : ""} · {x.role}</Text>
          <Text style={{ color: C.ink, marginTop: 2 }}>{x.body}</Text>
        </View>
      ))}
      <Text style={{ color: C.muted, fontSize: 11, marginTop: 6 }}>Nutritionist: {r.nutritionist ?? "unassigned"} · Physician: {r.physician ?? "any"}</Text>
      {r.can.reply && (
        <>
          <TextInput
            value={text}
            onChangeText={setText}
            multiline
            maxLength={2000}
            placeholder={physician ? "Physician reply…" : "A short, practical answer tied to their plan…"}
            placeholderTextColor={C.muted}
            style={{ minHeight: 70, marginTop: 10, borderWidth: 1, borderColor: C.line, borderRadius: 8, padding: 10, color: C.ink, backgroundColor: C.white, textAlignVertical: "top" }}
          />
          <View style={{ marginTop: 8 }}>
            <Button label={physician ? "Send physician reply" : "Send reply"} onPress={() => act("reply")} busy={busy === "reply"} disabled={text.trim().length < 2} />
          </View>
        </>
      )}
      {r.can.escalate && (
        <View style={{ marginTop: 8 }}>
          <Button label="Send to physician" kind="ghost" onPress={() => act("escalate")} busy={busy === "escalate"} />
        </View>
      )}
      {r.can.review && (
        <View style={{ marginTop: 8 }}>
          <Button label="Mark reviewed, no action needed" kind="ghost" onPress={() => act("review")} busy={busy === "review"} />
        </View>
      )}
      {msg && <ErrorText>{msg}</ErrorText>}
    </Card>
  );
}
