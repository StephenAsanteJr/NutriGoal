import { useState } from "react";
import { Platform, Pressable, Switch, Text, View } from "react-native";
import * as WebBrowser from "expo-web-browser";
import { useRouter } from "expo-router";
import { useSession } from "@/lib/session";
import { markLegalAccepted } from "@/lib/legal-state";
import { useData } from "@/lib/useData";
import type { LegalDoc } from "@/lib/home";
import { C, serif } from "@/lib/theme";
import { Body, Button, Card, ErrorText, Eyebrow, Loading, Screen } from "@/components/UI";

const LABEL: Record<string, string> = {
  terms: "I agree to the Terms of Service, including binding individual arbitration and the class-action waiver.",
  member: "I agree to the Member Terms.",
  consent: "I have read the Member Consent Form and give my informed consent.",
  clinician: "I agree to the Clinician Services Agreement.",
  organization: "I agree to the Organization Agreement on behalf of my organization.",
  privacy: "I have read the Privacy Policy and Cookie Policy.",
};

/** Blocking screen: accept the current version of every document this account type requires. */
export default function Legal() {
  const { call, signOut, token } = useSession();
  const router = useRouter();
  const { data } = useData<{ legalPending: LegalDoc[] }>("me");
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!data) return <Loading />;
  const docs = data.legalPending ?? [];
  const all = docs.every((d) => checked[d.id]);
  const open = (url: string) => (Platform.OS === "web" ? globalThis.open?.(url, "_blank") : WebBrowser.openBrowserAsync(url));
  const accept = async () => {
    setBusy(true);
    setError(null);
    try {
      await call("legal/accept", { docs: docs.map((d) => d.id) });
      markLegalAccepted(token);
      router.replace("/home");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Screen>
      <Eyebrow>Before you continue</Eyebrow>
      <Text style={{ fontFamily: serif, fontSize: 28, color: C.ink, marginBottom: 6 }}>Please review our terms</Text>
      <Body muted>Read each document, then switch it on to agree.</Body>
      {docs.map((d) => (
        <Card key={d.id}>
          <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 12 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: C.ink, fontWeight: "800" }}>{d.title}</Text>
              <Text style={{ color: C.slate, fontSize: 13, marginTop: 4 }}>{LABEL[d.id] ?? `I agree to the ${d.title}.`}</Text>
              <Pressable onPress={() => open(d.url)} accessibilityRole="link" style={{ marginTop: 8 }}>
                <Text style={{ color: C.red, fontWeight: "800" }}>Read the {d.title} ›</Text>
              </Pressable>
            </View>
            <Switch value={!!checked[d.id]} onValueChange={(v) => setChecked((c) => ({ ...c, [d.id]: v }))} trackColor={{ true: C.greenDeep, false: C.line }} accessibilityLabel={`Agree to the ${d.title}`} />
          </View>
        </Card>
      ))}
      <ErrorText>{error}</ErrorText>
      <Button label="Agree and continue" onPress={accept} busy={busy} disabled={!all} />
      <Button label="Sign out instead" kind="ghost" onPress={signOut} />
    </Screen>
  );
}
