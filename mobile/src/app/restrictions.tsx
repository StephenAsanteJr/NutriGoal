import { useState } from "react";
import { Pressable, Switch, TextInput, View } from "react-native";
import { Text } from "@/components/AppText";
import { useRouter } from "expo-router";
import { useSession } from "@/lib/session";
import { useData } from "@/lib/useData";
import { C, serif } from "@/lib/theme";
import { Body, Button, Card, ErrorText, Loading, Screen } from "@/components/UI";

type Group = { id: string; label: string; kind: "forced" | "voluntary"; items: { id: string; label: string }[] };
type Item = { id: string; source: string; detail?: string };
type Data = { groups: Group[]; items: Item[]; notes: string | null; sourceLabels: Record<string, string> };

const NONE = "no_known_food_allergies";
const SHORT: Record<string, string> = { epic: "Epic", record: "Record", report: "Report" };

/** Members list every dietary restriction their clinician should plan around (same list as the website). */
export default function Restrictions() {
  const { data, error, loading } = useData<Data>("restrictions");
  if (loading && !data) return <Loading />;
  if (!data) return <Screen><ErrorText>{error}</ErrorText></Screen>;
  return <Editor data={data} />;
}

function Editor({ data }: { data: Data }) {
  const { call } = useSession();
  const router = useRouter();
  const sources = new Map(data.items.map((i) => [i.id, i.source]));
  const allergyIds = data.groups.find((g) => g.id === "allergy")?.items.map((i) => i.id) ?? [];
  const [picked, setPicked] = useState<string[]>(data.items.map((i) => i.id));
  const [other, setOther] = useState(data.items.find((i) => i.id === "other_allergy")?.detail ?? "");
  const [notes, setNotes] = useState(data.notes ?? "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const imported = data.items.filter((i) => i.source !== "member" && picked.includes(i.id)).length;

  const toggle = (id: string) =>
    setPicked((p) => {
      if (p.includes(id)) return p.filter((x) => x !== id);
      if (id === NONE) return [...p.filter((x) => !allergyIds.includes(x)), id];
      if (allergyIds.includes(id)) return [...p.filter((x) => x !== NONE), id];
      return [...p, id];
    });

  const save = async () => {
    setBusy(true);
    setMsg(null);
    try {
      await call("restrictions", { ids: picked, other, notes });
      router.back();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Couldn't save. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <Text style={{ fontFamily: serif, fontSize: 26, color: C.ink }}>What should your clinician plan around?</Text>
      <Body muted>Red items are must-avoid. Green items are your choices and are always respected. Your clinician sees these with every ticket.</Body>

      {imported > 0 && (
        <Card tone="good">
          <Body>{imported} added from your health records (marked Epic or Report). Tap any that are wrong to remove them.</Body>
        </Card>
      )}

      <Card>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Text style={{ color: C.ink, fontWeight: "800" }}>No known food allergies</Text>
          <Switch value={picked.includes(NONE)} onValueChange={() => toggle(NONE)} trackColor={{ true: C.greenDeep, false: C.line }} accessibilityLabel="No known food allergies" />
        </View>
      </Card>

      {data.groups.map((g) => {
        const forced = g.kind === "forced";
        return (
          <View key={g.id} style={{ marginTop: 14 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 6 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: forced ? C.red : C.green }} />
              <Text style={{ color: C.ink, fontWeight: "800" }}>{g.label}</Text>
              <Text style={{ color: C.muted, fontSize: 12 }}>{forced ? "must avoid" : "by choice"}</Text>
            </View>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
              {g.items.map((it) => {
                const on = picked.includes(it.id);
                const src = sources.get(it.id);
                const tag = on && src && src !== "member" ? SHORT[src] : null;
                const border = on ? (forced ? C.red : C.greenDeep) : C.line;
                const bg = on ? (forced ? C.redTint : C.greenTint) : C.white;
                const fg = on ? (forced ? C.red : C.greenDeep) : C.ink;
                return (
                  <Pressable key={it.id} onPress={() => toggle(it.id)} accessibilityRole="checkbox" accessibilityState={{ checked: on }} style={{ borderRadius: 999, borderWidth: 1, borderColor: border, backgroundColor: bg, paddingHorizontal: 12, paddingVertical: 7, flexDirection: "row", alignItems: "center", gap: 6 }}>
                    <Text style={{ color: fg, fontWeight: "700", fontSize: 13 }}>{on ? "✓ " : ""}{it.label}</Text>
                    {tag && <Text style={{ color: C.greenDeep, backgroundColor: C.white, fontSize: 10, fontWeight: "800", paddingHorizontal: 4, borderRadius: 4 }}>{tag}</Text>}
                  </Pressable>
                );
              })}
            </View>
            {g.id === "allergy" && picked.includes("other_allergy") && (
              <TextInput value={other} onChangeText={setOther} maxLength={200} placeholder="Which foods? e.g. kiwi, strawberries" placeholderTextColor={C.muted} style={{ marginTop: 8, borderWidth: 1, borderColor: C.line, borderRadius: 8, padding: 10, color: C.ink, backgroundColor: C.white }} />
            )}
          </View>
        );
      })}

      <View style={{ marginTop: 16 }}>
        <Text style={{ color: C.ink, fontWeight: "800", marginBottom: 6 }}>Anything else (optional)</Text>
        <TextInput value={notes} onChangeText={setNotes} maxLength={1000} multiline placeholder="e.g. how severe a reaction is, fasting times, foods you can't stand" placeholderTextColor={C.muted} style={{ minHeight: 80, borderWidth: 1, borderColor: C.line, borderRadius: 8, padding: 10, color: C.ink, backgroundColor: C.white, textAlignVertical: "top" }} />
      </View>

      {msg && <ErrorText>{msg}</ErrorText>}
      <View style={{ marginTop: 16, marginBottom: 24 }}>
        <Button label="Save restrictions" onPress={save} busy={busy} />
      </View>
    </Screen>
  );
}
