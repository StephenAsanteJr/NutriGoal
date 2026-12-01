import { useEffect, useState } from "react";
import { Switch, View } from "react-native";
import { Text } from "@/components/AppText";
import { disablePush, enablePush } from "@/lib/push";
import { useRouter } from "expo-router";
import { useSession } from "@/lib/session";
import { usePlayer } from "@/lib/player";
import { openWeb } from "@/lib/web";
import { initials, useHome } from "@/lib/home";
import { C, serif } from "@/lib/theme";
import { Body, Screen } from "@/components/UI";
import { Row, RowGroup, SectionLabel } from "@/components/Rows";

const ROLE_LABEL = { member: "Member", clinician: "Clinician", manager: "NutriGoal management", org_manager: "Organizational manager" } as const;

export default function Account() {
  const { name, role, signOut, call } = useSession();
  const { data } = useHome();
  const router = useRouter();
  const player = usePlayer();
  const web = (next: string) => openWeb(call, next).catch(() => {});
  const member = data?.role === "member" ? data : null;
  const plan = member?.membership ? (member.membership.plan === "yearly" ? "Annual membership" : "Monthly membership") : null;
  const sub = data?.role === "clinician" ? data.credential : role ? ROLE_LABEL[role] : null;
  const [push, setPush] = useState<boolean | null>(null);
  const [pushBusy, setPushBusy] = useState(false);
  const [pushNote, setPushNote] = useState<string | null>(null);
  useEffect(() => {
    call<{ pushEnabled?: boolean }>("me").then((m) => setPush(!!m.pushEnabled)).catch(() => setPush(false));
  }, [call]);
  const togglePush = async (on: boolean) => {
    setPushBusy(true);
    setPushNote(null);
    try {
      if (on) {
        const r = await enablePush(call);
        if (r.ok) setPush(true);
        else setPushNote(r.message);
      } else {
        await disablePush(call);
        setPush(false);
      }
    } finally {
      setPushBusy(false);
    }
  };

  return (
    <Screen tab>
      <View style={{ alignItems: "center", marginTop: 16 }}>
        <View style={{ width: 76, height: 76, borderRadius: 38, backgroundColor: C.ink, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ color: C.white, fontWeight: "800", fontSize: 26 }}>{initials(name ?? "")}</Text>
        </View>
        <Text style={{ fontFamily: serif, fontSize: 26, color: C.ink, marginTop: 10 }}>{name}</Text>
        {sub && <Text style={{ color: C.muted, marginTop: 2 }}>{sub}</Text>}
      </View>

      {role === "member" && (
        <>
          <SectionLabel>Membership</SectionLabel>
          <RowGroup>
            <Row icon="ribbon" tone={plan ? "green" : "ink"} title={plan ?? "No membership yet"} subtitle={plan ? `${member!.membership!.credits} ticket credit${member!.membership!.credits === 1 ? "" : "s"} left` : "$34.99/mo or $360/yr: a ticket every month plus the Support Pack"} subtitleTone={plan ? "green" : "muted"} onPress={() => web("/membership")} />
            <Row icon="chatbox-ellipses-outline" tone="green" title="Support Pack" subtitle="Mini-requests to your nutritionist, with physician oversight" onPress={() => router.push("/support")} />
            <Row icon="nutrition-outline" tone="red" title="Dietary restrictions" subtitle="Allergies, medical diets and food choices your clinician plans around" onPress={() => router.push("/restrictions")} />
            <Row icon="receipt" tone="red" title="Payments and receipts" onPress={() => web("/payments")} />
            <Row icon="settings-outline" tone="red" title="Goals, units and reminders" subtitle="Your settings, like MyFitnessPal's" onPress={() => web("/membership?tab=settings")} />
          </RowGroup>
        </>
      )}

      <SectionLabel>Notifications</SectionLabel>
      <RowGroup>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, padding: 14 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: C.ink, fontWeight: "800" }}>Push notifications</Text>
            <Text style={{ color: C.muted, fontSize: 13, marginTop: 2 }}>
              {push ? "On for this phone. You'll get a heads-up when there's news, without any health details on your lock screen." : "Get a heads-up on this phone when a plan is ready, a ticket arrives or something needs you."}
            </Text>
          </View>
          <Switch value={!!push} disabled={push === null || pushBusy} onValueChange={togglePush} trackColor={{ true: C.greenDeep, false: C.line }} accessibilityLabel="Push notifications" />
        </View>
      </RowGroup>
      {pushNote && <Text style={{ color: C.red, fontSize: 13, marginTop: 6 }}>{pushNote}</Text>}

      <SectionLabel>Voice</SectionLabel>
      <RowGroup>
        <Row
          icon="volume-high"
          tone="green"
          title="Read-aloud voice and speed"
          subtitle={`${player.prefs.rate}× · tap to preview, then the sliders icon to change`}
          onPress={() =>
            player.play(
              "Voice preview",
              role === "member"
                ? "This is how NutriGoal reads your plans and tickets aloud. Open the voice settings in the player to choose a different voice or speed."
                : "This is how NutriGoal reads the tickets sent to you. Open the voice settings in the player to choose a different voice or speed.",
            )
          }
        />
      </RowGroup>

      <SectionLabel>More</SectionLabel>
      <RowGroup>
        <Row icon="open-outline" tone="ink" title="Open the full website" subtitle="Already signed in" onPress={() => web(role === "member" ? "/dashboard" : role === "org_manager" ? "/org" : "/staff")} />
        {role === "member" && <Row icon="chatbubbles" tone="green" title="Ask NutriGoal" subtitle="Support for orders, tickets and reminders" onPress={() => router.push("/assistant")} />}
        <Row icon="document-text-outline" tone="ink" title="Terms and policies" subtitle="Terms of Service, consent, privacy and cookies" onPress={() => router.push("/legal-docs")} />
        <Row icon="log-out-outline" tone="red" title="Sign out" onPress={signOut} />
      </RowGroup>
      <View style={{ marginTop: 16 }}>
        <Body muted>Real words from real people: every NutriGoal plan is written and signed by a licensed clinician.</Body>
      </View>
    </Screen>
  );
}
