import { useState } from "react";
import { Pressable, View } from "react-native";
import { Text } from "@/components/AppText";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useData } from "@/lib/useData";
import { useSession } from "@/lib/session";
import { C, serif } from "@/lib/theme";
import { Bubble, BubbleCluster } from "@/components/Bubble";
import { Body, Card, ErrorText, Eyebrow, Loading, Pill, Screen } from "@/components/UI";
import { ListenButton } from "@/components/Voice";
import { ClinicianFoodsCard } from "@/components/Foods";
import { RateCard } from "@/components/RateCard";
import type { ClinicianFoods } from "@/lib/home";
import { planScript } from "@/lib/voice";

type RestrictionEntry = { id: string; label: string; source: string; imported: boolean; group: string };
type RestrictionsView = { forced: RestrictionEntry[]; voluntary: RestrictionEntry[]; none: boolean; notes: string | null; empty: boolean };

type D = {
  ticket: { id: number; number: string; goal: string; goalType: string; status: string; statusLabel: string; member: string; clinician: string | null; dueAt: string | null; typicalDiet: string; setbacks: string; target: string; routing: string | null; nudges: number };
  about?: { label: string; value: string }[] | null;
  response: { recommendation: string; steps: { title: string; detail: string; timeframe: string }[]; clinician: string; aiAssist: string; foods?: ClinicianFoods | null; rating?: number | null; ratingComment?: string | null; at: string } | null;
  canRespond: boolean;
  restrictions?: RestrictionsView;
  progress?: { done: number[]; supportPack: boolean } | null;
};

function Chip({ label, forced, note }: { label: string; forced: boolean; note?: string }) {
  return (
    <View style={{ borderRadius: 999, borderWidth: 1, borderColor: forced ? "rgba(204,0,0,0.4)" : "rgba(25,122,86,0.3)", backgroundColor: forced ? C.redTint : C.greenTint, paddingHorizontal: 10, paddingVertical: 5 }}>
      <Text style={{ color: forced ? C.red : C.greenDeep, fontWeight: "700", fontSize: 12 }}>
        {label}
        {note ? <Text style={{ color: C.slate, fontWeight: "400" }}> · {note}</Text> : null}
      </Text>
    </View>
  );
}

/** Allergies, medical diets and food choices: red = must avoid, green = by choice. */
function RestrictionsCard({ r, member, onEdit }: { r: RestrictionsView; member: boolean; onEdit?: () => void }) {
  return (
    <Card>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
        <Eyebrow>Dietary restrictions</Eyebrow>
        {onEdit && <Text onPress={onEdit} style={{ color: C.greenDeep, fontWeight: "800", fontSize: 13 }}>Edit</Text>}
      </View>
      {r.empty ? (
        <Body muted>{member ? "None listed yet. Add allergies, medical diets and food choices so your clinician can plan around them." : "None listed. Confirm allergies before recommending specific foods."}</Body>
      ) : (
        <>
          {r.none && !r.forced.some((f) => f.group === "Food allergies") && <Text style={{ color: C.ink, fontWeight: "800", marginBottom: 6 }}>No known food allergies</Text>}
          {r.forced.length > 0 && (
            <>
              <Text style={{ color: C.red, fontWeight: "800", fontSize: 11, letterSpacing: 1, marginBottom: 6 }}>MUST AVOID OR MANAGE</Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
                {r.forced.map((f) => <Chip key={f.id} label={f.label} forced note={f.imported ? f.source.replace(/^From (an |a )?/, "") : undefined} />)}
              </View>
            </>
          )}
          {r.voluntary.length > 0 && (
            <>
              <Text style={{ color: C.greenDeep, fontWeight: "800", fontSize: 11, letterSpacing: 1, marginBottom: 6 }}>BY CHOICE</Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
                {r.voluntary.map((f) => <Chip key={f.id} label={f.label} forced={false} />)}
              </View>
            </>
          )}
          {r.notes ? <Body>Notes: {r.notes}</Body> : null}
        </>
      )}
    </Card>
  );
}

export default function TicketDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, error, loading, reload } = useData<D>(`tickets/${id}`);
  const { role, call } = useSession();
  const router = useRouter();
  const [msg, setMsg] = useState<string | null>(null);
  if (loading && !data) return <Loading />;
  if (!data) return <Screen><ErrorText>{error}</ErrorText></Screen>;
  const t = data.ticket;
  const progress = data.progress;
  const toggleStep = async (i: number) => {
    try {
      await call(`tickets/${t.id}/steps/${i}`, {});
      reload();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Couldn't update the step.");
    }
  };
  const nudge = async () => {
    try {
      const r = await call<{ message: string }>(`tickets/${t.id}/nudge`, {});
      setMsg(r.message);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Couldn't send the nudge.");
    }
    reload();
  };

  return (
    <Screen>
      <Eyebrow>{t.number} · {t.goalType}</Eyebrow>
      <Text style={{ fontFamily: serif, fontSize: 26, color: C.ink, marginBottom: 8 }}>{t.goal}</Text>
      <Pill label={t.statusLabel} tone={t.status === "responded" ? "good" : "info"} />

      {data.response ? (
        <Card>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
            <Eyebrow>Recommendation</Eyebrow>
            <ListenButton label={role === "member" ? "Listen to my plan" : "Listen to plan"} title={`Plan for ${t.number}`} text={planScript({ ...data.response, clinician: role === "member" ? data.response.clinician : undefined })} />
          </View>
          <Text style={{ fontFamily: serif, fontSize: 19, color: C.ink, lineHeight: 26 }}>{data.response.recommendation}</Text>
          <View style={{ marginTop: 12 }}>
            {data.response.steps.map((s, i) => (
              <View key={i} style={{ flexDirection: "row", gap: 10, paddingVertical: 10, borderTopWidth: 1, borderTopColor: C.line }}>
                <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: C.ink, alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ color: C.white, fontWeight: "800" }}>{i + 1}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: "800", color: progress?.done.includes(i) ? C.muted : C.ink, textDecorationLine: progress?.done.includes(i) ? "line-through" : "none" }}>{s.title}</Text>
                  <Text style={{ color: C.slate, marginTop: 2 }}>{s.detail}</Text>
                  <Text style={{ color: C.red, fontWeight: "700", marginTop: 4, fontSize: 12 }}>⏱ {s.timeframe}</Text>
                  {role === "member" && progress && (
                    <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 12, marginTop: 8 }}>
                      <Pressable onPress={() => toggleStep(i)} accessibilityRole="checkbox" accessibilityState={{ checked: progress.done.includes(i) }} style={{ borderRadius: 999, borderWidth: 1, borderColor: progress.done.includes(i) ? C.greenDeep : C.line, backgroundColor: progress.done.includes(i) ? C.greenTint : C.white, paddingHorizontal: 10, paddingVertical: 4 }}>
                        <Text style={{ color: progress.done.includes(i) ? C.greenDeep : C.slate, fontWeight: "800", fontSize: 12 }}>{progress.done.includes(i) ? "✓ Done" : "Mark done"}</Text>
                      </Pressable>
                      <Text onPress={() => router.push(progress.supportPack ? `/support?ticket=${t.id}&step=${i}` : "/support")} style={{ color: C.greenDeep, fontWeight: "800", fontSize: 12 }}>
                        {progress.supportPack ? "Ask about this step ›" : "Questions? Support Pack ›"}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            ))}
          </View>
          <Text style={{ color: C.muted, fontSize: 12, marginTop: 8 }}>
            Written and reviewed by {data.response.clinician}. AI writing help: {data.response.aiAssist === "wording" ? "used for wording only" : "not used"}.
          </Text>
        </Card>
      ) : (
        <Card>
          <Body>{t.clinician ? `${t.clinician} has this ticket.` : "Matching a clinician."}{t.dueAt ? ` Response due ${new Date(t.dueAt).toLocaleString()}.` : ""}</Body>
          {t.nudges ? <Body muted>Nudged {t.nudges}×</Body> : null}
        </Card>
      )}
      {data.response?.foods ? <ClinicianFoodsCard foods={data.response.foods} clinician={data.response.clinician} /> : null}
      {data.response && role === "member" && (
        <RateCard
          clinician={data.response.clinician.split(",")[0]}
          rating={data.response.rating ?? null}
          onRate={async (rating, comment) => {
            await call(`tickets/${t.id}/rate`, { rating, comment });
            reload();
          }}
        />
      )}

      {msg && <Card tone="good"><Body>{msg}</Body></Card>}

      {!data.response && (
        <BubbleCluster>
          {role === "member" && <Bubble size={120} label="Nudge clinician" icon="⚑" color="#ffb547" textColor={C.ink} onPress={nudge} />}
          {role === "manager" && <Bubble size={120} label="Send nudge" icon="⚑" color="#ffb547" textColor={C.ink} onPress={nudge} />}
          {data.canRespond && <Bubble size={140} label="Write response" icon="✍️" color={C.greenDeep} onPress={() => router.push(`/respond/${t.id}`)} />}
        </BubbleCluster>
      )}

      <Card>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
          <Eyebrow>{role === "member" ? "What you sent" : `From ${t.member}`}</Eyebrow>
          <ListenButton label="Listen" title={`${t.number}: ${t.goal}`} text={`${role === "member" ? "Your goal" : `${t.member}'s goal`}: ${t.goal}. Typical diet: ${t.typicalDiet}. Setbacks: ${t.setbacks}. Target: ${t.target}.`} />
        </View>
        <Text style={{ fontWeight: "700", color: C.ink }}>Typical diet</Text>
        <Body>{t.typicalDiet}</Body>
        <Text style={{ fontWeight: "700", color: C.ink, marginTop: 8 }}>Setbacks</Text>
        <Body>{t.setbacks}</Body>
        <Text style={{ fontWeight: "700", color: C.ink, marginTop: 8 }}>Target</Text>
        <Body>{t.target}</Body>
        {t.routing && <Text style={{ color: C.muted, fontSize: 12, marginTop: 8 }}>Routing: {t.routing}</Text>}
      </Card>
      {data.restrictions && <RestrictionsCard r={data.restrictions} member={role === "member"} onEdit={role === "member" ? () => router.push("/restrictions") : undefined} />}
      {role !== "member" && data.about && data.about.length > 0 && (
        <Card>
          <Eyebrow>About the member</Eyebrow>
          {data.about.map((r) => (
            <View key={r.label} style={{ flexDirection: "row", paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: C.line }}>
              <Text style={{ width: 118, color: C.muted, fontSize: 13 }}>{r.label}</Text>
              <Text style={{ flex: 1, color: C.ink, fontSize: 13 }}>{r.value}</Text>
            </View>
          ))}
        </Card>
      )}
    </Screen>
  );
}
