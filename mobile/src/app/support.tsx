import { useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { Text } from "@/components/AppText";
import { useLocalSearchParams } from "expo-router";
import { useSession } from "@/lib/session";
import { useData } from "@/lib/useData";
import { openWeb } from "@/lib/web";
import { C, serif } from "@/lib/theme";
import { Body, Button, Card, ErrorText, Eyebrow, Loading, Pill, Screen } from "@/components/UI";

type Reply = { id: string; author: string; credential: string | null; role: "nutritionist" | "physician"; body: string; at: string };
type Req = {
  id: string; body: string; createdAt: string; flag: "routine" | "significant" | "critical"; flagLabel: string; flagged: boolean; answered: boolean;
  step: { ticketId: number; number: string; index: number; title: string } | null; replies: Reply[];
};
type Data = {
  hasPack: boolean;
  name: string;
  replyHours: number;
  prices: { monthly: string; yearly: string; supportPack: string };
  focusOptions: { id: string; label: string; blurb: string }[];
  plan: { focus: string; focusLabel: string; goal: string | null; physicianWatch: string | null } | null;
  usage: { used: number; limit: number; remaining: number; resetsOn: string };
  team: { nutritionist: string | null; physician: string | null } | null;
  requests: Req[];
  steps: { ticketId: number; stepIndex: number; label: string }[];
};

const inputStyle = { borderWidth: 1, borderColor: C.line, borderRadius: 8, padding: 10, color: C.ink, backgroundColor: C.white } as const;

/** Support Pack: ongoing counseling. Members send up to 4 mini-requests a month; a physician watches for anything significant. */
export default function Support() {
  const params = useLocalSearchParams<{ ticket?: string; step?: string }>();
  const { data, error, loading, reload } = useData<Data>("support");
  if (loading && !data) return <Loading />;
  if (!data) return <Screen><ErrorText>{error}</ErrorText></Screen>;
  if (!data.hasPack) return <NoPack d={data} />;
  if (!data.plan) return <Screen><Setup d={data} onSaved={reload} /></Screen>;
  return <Main d={data} reload={reload} ticket={Number(params.ticket) || null} step={params.step != null && params.step !== "" ? Number(params.step) : null} />;
}

function NoPack({ d }: { d: Data }) {
  const { call } = useSession();
  return (
    <Screen>
      <Text style={{ fontFamily: serif, fontSize: 26, color: C.ink }}>Ongoing nutrition counseling</Text>
      <Body muted>Lasting change usually takes more than one plan. The Support Pack keeps a nutritionist with you between goal tickets.</Body>
      <Card>
        {[
          `Up to ${d.usage.limit} mini-requests a month to your own nutritionist`,
          "Ask about any step of your plan as you work through it",
          "A physician watches for anything significant or critical",
          `Replies within ${d.replyHours} hours`,
          "Geared to your need: diabetes, kidney health, weight, GLP-1 and more",
        ].map((t) => (
          <Body key={t}>✓ {t}</Body>
        ))}
      </Card>
      <Button label={`Join membership · ${d.prices.monthly}/mo`} onPress={() => openWeb(call, "/membership").catch(() => {})} />
      <View style={{ height: 8 }} />
      <Button label={`Just the Support Pack · ${d.prices.supportPack}/mo`} kind="ghost" onPress={() => openWeb(call, "/marketplace#addons").catch(() => {})} />
    </Screen>
  );
}

function Setup({ d, onSaved, editing = false }: { d: Data; onSaved: () => void; editing?: boolean }) {
  const { call } = useSession();
  const [focus, setFocus] = useState(d.plan?.focus ?? "");
  const [goal, setGoal] = useState(d.plan?.goal ?? "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const save = async () => {
    setBusy(true);
    setMsg(null);
    try {
      await call("support/plan", { focus, goal });
      onSaved();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Couldn't save. Try again.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <View>
      {!editing && (
        <>
          <Text style={{ fontFamily: serif, fontSize: 26, color: C.ink }}>Set up your Support Pack</Text>
          <Body muted>Pick the need it&apos;s geared to. We&apos;ll match you with a nutritionist and a monitoring physician who know it well.</Body>
        </>
      )}
      <View style={{ gap: 8, marginTop: 10 }}>
        {d.focusOptions.map((f) => {
          const on = focus === f.id;
          return (
            <Pressable key={f.id} onPress={() => setFocus(f.id)} accessibilityRole="radio" accessibilityState={{ checked: on }} style={{ borderWidth: 1, borderColor: on ? C.greenDeep : C.line, backgroundColor: on ? C.greenTint : C.white, borderRadius: 10, padding: 12 }}>
              <Text style={{ fontWeight: "800", color: on ? C.greenDeep : C.ink }}>{on ? "✓ " : ""}{f.label}</Text>
              <Text style={{ color: C.slate, fontSize: 13, marginTop: 2 }}>{f.blurb}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={{ color: C.ink, fontWeight: "800", marginTop: 14, marginBottom: 6 }}>Your ongoing goal</Text>
      <TextInput value={goal} onChangeText={setGoal} maxLength={300} placeholder="e.g. Keep my A1C under 6.5 with foods my family cooks" placeholderTextColor={C.muted} style={inputStyle} />
      {msg && <ErrorText>{msg}</ErrorText>}
      <View style={{ marginTop: 14 }}>
        <Button label={editing ? "Save changes" : "Start my Support Pack"} onPress={save} busy={busy} disabled={!focus || goal.trim().length < 5} />
      </View>
    </View>
  );
}

function Main({ d, reload, ticket, step }: { d: Data; reload: () => void; ticket: number | null; step: number | null }) {
  const { call } = useSession();
  const initial = ticket != null && step != null && d.steps.some((s) => s.ticketId === ticket && s.stepIndex === step) ? `${ticket}:${step}` : "";
  const [about, setAbout] = useState(initial);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "good" | "alert"; text: string } | null>(null);
  const [editing, setEditing] = useState(false);
  const reset = new Date(d.usage.resetsOn).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" });

  const send = async () => {
    setBusy(true);
    setMsg(null);
    const [t, s] = about ? about.split(":").map(Number) : [null, null];
    try {
      const r = await call<{ flag: Req["flag"]; remaining: number }>("support/requests", { body: text, ticketId: t, stepIndex: s });
      setText("");
      setAbout("");
      setMsg(
        r.flag === "critical"
          ? { tone: "alert", text: "If this is an emergency, call 911 now. For a mental health crisis, call or text 988. Your physician has been alerted, but mini-requests aren't monitored around the clock." }
          : { tone: "good", text: `Sent to your nutritionist.${r.flag === "significant" ? " A physician will also review it." : ""} ${r.remaining} left this month.` },
      );
      reload();
    } catch (e) {
      setMsg({ tone: "alert", text: e instanceof Error ? e.message : "Couldn't send. Try again." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <Eyebrow>Geared to</Eyebrow>
      <Text style={{ fontFamily: serif, fontSize: 24, color: C.ink }}>{d.plan!.focusLabel}</Text>
      {d.plan!.goal ? <Body muted>“{d.plan!.goal}”</Body> : null}
      <Text onPress={() => setEditing((v) => !v)} style={{ color: C.greenDeep, fontWeight: "800", marginTop: 4 }}>{editing ? "Close" : "Change focus or goal"}</Text>
      {editing && (
        <Card>
          <Setup d={d} editing onSaved={() => { setEditing(false); reload(); }} />
        </Card>
      )}

      <Card>
        <Eyebrow>Your care team</Eyebrow>
        <Body>Nutritionist: {d.team?.nutritionist ?? "matching you now"}</Body>
        <Body>Monitoring physician: {d.team?.physician ?? "a NutriGoal physician"}</Body>
        {d.plan!.physicianWatch ? <Body muted>Your physician watches especially for {d.plan!.physicianWatch}.</Body> : null}
      </Card>

      <Card>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Eyebrow>Send a mini-request</Eyebrow>
          <View style={{ flexDirection: "row", gap: 4 }} accessibilityLabel={`${d.usage.used} of ${d.usage.limit} used`}>
            {Array.from({ length: d.usage.limit }, (_, i) => (
              <View key={i} style={{ width: 18, height: 8, borderRadius: 4, backgroundColor: i < d.usage.used ? C.greenDeep : C.line }} />
            ))}
          </View>
        </View>
        <Body muted>
          {d.usage.remaining > 0
            ? `${d.usage.remaining} of ${d.usage.limit} left this month (resets ${reset}). Replies within ${d.replyHours} hours.`
            : `All ${d.usage.limit} used this month (resets ${reset}). Urgent health concerns still reach your physician.`}
        </Body>
        {d.steps.length > 0 && (
          <View style={{ marginTop: 8, gap: 6 }}>
            <Text style={{ color: C.ink, fontWeight: "800" }}>About a step of your plan? (optional)</Text>
            {[{ key: "", label: "No, a general question" }, ...d.steps.slice(0, 12).map((s) => ({ key: `${s.ticketId}:${s.stepIndex}`, label: s.label }))].map((o) => {
              const on = about === o.key;
              return (
                <Pressable key={o.key || "none"} onPress={() => setAbout(o.key)} accessibilityRole="radio" accessibilityState={{ checked: on }} style={{ borderWidth: 1, borderColor: on ? C.greenDeep : C.line, backgroundColor: on ? C.greenTint : C.white, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8 }}>
                  <Text style={{ color: on ? C.greenDeep : C.ink, fontSize: 13, fontWeight: on ? "800" : "400" }}>{o.label}</Text>
                </Pressable>
              );
            })}
          </View>
        )}
        <TextInput
          value={text}
          onChangeText={setText}
          maxLength={600}
          multiline
          placeholder="e.g. Step 2 says 30 g of protein at breakfast. I'm vegetarian and hate eggs. What else works?"
          placeholderTextColor={C.muted}
          style={[inputStyle, { minHeight: 90, marginTop: 10, textAlignVertical: "top" }]}
        />
        {msg && (
          <View style={{ marginTop: 8, padding: 10, borderRadius: 8, backgroundColor: msg.tone === "good" ? C.goodTint : C.alertTint }}>
            <Text style={{ color: msg.tone === "good" ? C.good : C.alert, fontWeight: "700" }}>{msg.text}</Text>
          </View>
        )}
        <View style={{ marginTop: 10 }}>
          <Button label={d.usage.remaining > 0 ? "Send to my nutritionist" : "Send (urgent concerns only)"} onPress={send} busy={busy} disabled={text.trim().length < 10} />
        </View>
      </Card>

      <View style={{ padding: 12, borderRadius: 10, backgroundColor: C.redTint, marginTop: 4 }}>
        <Text style={{ color: C.ink, fontSize: 13 }}>
          <Text style={{ color: C.red, fontWeight: "800" }}>Not for emergencies. </Text>
          Chest pain, trouble breathing, fainting or thoughts of harming yourself: call 911, or call or text 988.
        </Text>
      </View>

      <Text style={{ fontFamily: serif, fontSize: 20, color: C.ink, marginTop: 16, marginBottom: 6 }}>Your mini-requests</Text>
      {d.requests.length === 0 ? (
        <Body muted>Nothing yet. Ask about a step of your plan, share how your week went, or check a food swap.</Body>
      ) : (
        d.requests.map((r) => (
          <Card key={r.id}>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 6 }}>
              <Pill label={r.answered ? "Answered" : "Waiting for reply"} tone={r.answered ? "good" : "info"} />
              {r.flagged && <Pill label={r.flagLabel} tone="alert" />}
            </View>
            <Text style={{ color: C.muted, fontSize: 12 }}>
              {new Date(r.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
              {r.step ? ` · ${r.step.number} step ${r.step.index}: ${r.step.title}` : ""}
            </Text>
            <Body>{r.body}</Body>
            {r.replies.map((x) => (
              <View key={x.id} style={{ marginTop: 8, padding: 10, borderRadius: 8, backgroundColor: x.role === "physician" ? C.redTint : C.greenTint }}>
                <Text style={{ fontWeight: "800", color: C.ink, fontSize: 12 }}>
                  {x.author}
                  {x.credential ? `, ${x.credential}` : ""} · {x.role}
                </Text>
                <Text style={{ color: C.ink, marginTop: 2 }}>{x.body}</Text>
              </View>
            ))}
          </Card>
        ))
      )}
    </Screen>
  );
}
