import { useState } from "react";
import { Pressable, ScrollView, Switch, View } from "react-native";
import { Text } from "@/components/AppText";
import { useRouter } from "expo-router";
import { useSession } from "@/lib/session";
import { useData } from "@/lib/useData";
import { C } from "@/lib/theme";
import {
  BOTTOM_COLORS, BROWS, EYE_COLORS, EYES, FACE_SHAPES, GLASSES, HEADWEAR, LIPS, MOUTHS, NOSES, OUTFIT_COLORS, OUTFITS,
  type AvatarFeatures,
} from "@/lib/avatar-art";
import { Character } from "@/components/Character";
import { Button, Card, ErrorText, Loading, Screen } from "@/components/UI";

type Opt = { id: string; label: string };
type Data = {
  sex: "male" | "female";
  build: { heightCm: number; weightKg: number; bodyFatPct: number } | null;
  current: { skinTone: string; hairStyle: string; hairColor: string; facialHair: string; features: AvatarFeatures };
  options: { skinTones: (Opt & { hex: string; shade: string })[]; hairStyles: Opt[]; hairColors: Opt[]; facialHair: Opt[] };
};

const TABS = ["Skin", "Face", "Eyes", "Brows & nose", "Mouth", "Hair", "Outfit", "Extras"] as const;

function Chips({ label, options, value, onPick }: { label: string; options: readonly Opt[]; value: string; onPick: (id: string) => void }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={{ color: C.ink, fontWeight: "800", marginBottom: 6 }}>{label}</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
        {options.map((o) => {
          const on = value === o.id;
          return (
            <Pressable key={o.id} onPress={() => onPick(o.id)} accessibilityRole="radio" accessibilityState={{ checked: on }} style={{ borderRadius: 999, borderWidth: 1, borderColor: on ? C.greenDeep : C.line, backgroundColor: on ? C.greenTint : C.white, paddingHorizontal: 12, paddingVertical: 7 }}>
              <Text style={{ color: on ? C.greenDeep : C.ink, fontWeight: "700", fontSize: 13 }}>{o.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function Swatches({ label, options, value, onPick }: { label: string; options: readonly (Opt & { hex?: string; shade?: string })[]; value: string; onPick: (id: string) => void }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={{ color: C.ink, fontWeight: "800", marginBottom: 6 }}>{label}</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {options.map((o) => {
          const on = value === o.id;
          return (
            <Pressable key={o.id} onPress={() => onPick(o.id)} accessibilityRole="radio" accessibilityLabel={o.label} accessibilityState={{ checked: on }} style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: o.hex ?? o.id, borderWidth: on ? 3 : 1, borderColor: on ? C.greenDeep : C.line }} />
          );
        })}
      </View>
    </View>
  );
}

function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 6 }}>
      <Text style={{ color: C.ink, fontWeight: "700" }}>{label}</Text>
      <Switch value={on} onValueChange={onChange} trackColor={{ true: C.greenDeep, false: C.line }} />
    </View>
  );
}

/** Bitmoji-style avatar creator in the app, with a live preview on the member's measured body. */
export default function AvatarEditor() {
  const { call } = useSession();
  const router = useRouter();
  const { data } = useData<Data>("avatar");
  const [tab, setTab] = useState<(typeof TABS)[number]>("Skin");
  const [edited, setLook] = useState<Data["current"] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const look = edited ?? data?.current ?? null; // the saved look until the member changes something
  if (!data || !look) return <Loading />;
  const f = look.features;
  const set = (patch: Partial<AvatarFeatures>) => setLook({ ...look, features: { ...f, ...patch } });
  const tone = data.options.skinTones.find((t) => t.id === look.skinTone) ?? data.options.skinTones[2];
  const b = data.build ?? { heightCm: data.sex === "male" ? 178 : 165, weightKg: data.sex === "male" ? 80 : 65, bodyFatPct: data.sex === "male" ? 20 : 28 };

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      await call("avatar", look);
      router.back();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't save.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <Card>
        <View style={{ alignItems: "center" }}>
          <Character sex={data.sex} heightCm={b.heightCm} weightKg={b.weightKg} bodyFatPct={b.bodyFatPct} height={240}
            look={{ skin: tone.hex, skinShade: tone.shade, hairStyle: look.hairStyle, hairColor: look.hairColor, facialHair: look.facialHair, features: f }} />
        </View>
      </Card>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingVertical: 8 }}>
        {TABS.map((t) => (
          <Pressable key={t} onPress={() => setTab(t)} accessibilityRole="tab" accessibilityState={{ selected: tab === t }} style={{ borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: tab === t ? C.red : C.white, borderWidth: 1, borderColor: tab === t ? C.red : C.line }}>
            <Text style={{ color: tab === t ? C.white : C.ink, fontWeight: "800", fontSize: 13 }}>{t}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <Card>
        {tab === "Skin" && (
          <>
            <Swatches label="Skin tone" options={data.options.skinTones} value={look.skinTone} onPick={(id) => setLook({ ...look, skinTone: id })} />
            <Toggle label="Freckles" on={f.freckles} onChange={(v) => set({ freckles: v })} />
          </>
        )}
        {tab === "Face" && (
          <>
            <Chips label="Face shape" options={FACE_SHAPES} value={f.face} onPick={(id) => set({ face: id as AvatarFeatures["face"] })} />
            <Toggle label="Blush" on={f.blush} onChange={(v) => set({ blush: v })} />
          </>
        )}
        {tab === "Eyes" && (
          <>
            <Chips label="Eyes" options={EYES} value={f.eyes} onPick={(id) => set({ eyes: id as AvatarFeatures["eyes"] })} />
            <Swatches label="Eye colour" options={EYE_COLORS} value={f.eyeColor} onPick={(id) => set({ eyeColor: id })} />
            <Chips label="Glasses" options={GLASSES} value={f.glasses} onPick={(id) => set({ glasses: id as AvatarFeatures["glasses"] })} />
          </>
        )}
        {tab === "Brows & nose" && (
          <>
            <Chips label="Eyebrows" options={BROWS} value={f.brows} onPick={(id) => set({ brows: id as AvatarFeatures["brows"] })} />
            <Chips label="Nose" options={NOSES} value={f.nose} onPick={(id) => set({ nose: id as AvatarFeatures["nose"] })} />
          </>
        )}
        {tab === "Mouth" && (
          <>
            <Chips label="Expression" options={MOUTHS} value={f.mouth} onPick={(id) => set({ mouth: id as AvatarFeatures["mouth"] })} />
            <Chips label="Lip colour" options={LIPS} value={f.lips} onPick={(id) => set({ lips: id as AvatarFeatures["lips"] })} />
          </>
        )}
        {tab === "Hair" && (
          <>
            <Chips label="Hair style" options={data.options.hairStyles} value={look.hairStyle} onPick={(id) => setLook({ ...look, hairStyle: id })} />
            <Swatches label="Hair colour" options={data.options.hairColors} value={look.hairColor} onPick={(id) => setLook({ ...look, hairColor: id })} />
            {data.sex === "male" && <Chips label="Facial hair" options={data.options.facialHair} value={look.facialHair} onPick={(id) => setLook({ ...look, facialHair: id })} />}
            <Chips label="Headwear" options={HEADWEAR} value={f.headwear} onPick={(id) => set({ headwear: id as AvatarFeatures["headwear"] })} />
          </>
        )}
        {tab === "Outfit" && (
          <>
            <Chips label="Top" options={OUTFITS} value={f.outfit} onPick={(id) => set({ outfit: id as AvatarFeatures["outfit"] })} />
            <Swatches label="Top and headwear colour" options={OUTFIT_COLORS} value={f.outfitColor} onPick={(id) => set({ outfitColor: id })} />
            <Swatches label="Shorts colour" options={BOTTOM_COLORS} value={f.bottomColor} onPick={(id) => set({ bottomColor: id })} />
          </>
        )}
        {tab === "Extras" && (
          <>
            <Toggle label="Earrings" on={f.earrings} onChange={(v) => set({ earrings: v })} />
            <Toggle label="Freckles" on={f.freckles} onChange={(v) => set({ freckles: v })} />
            <Toggle label="Blush" on={f.blush} onChange={(v) => set({ blush: v })} />
          </>
        )}
      </Card>
      <ErrorText>{error}</ErrorText>
      <Button label="Save my avatar" onPress={save} busy={busy} />
    </Screen>
  );
}
