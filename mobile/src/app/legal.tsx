import { useState } from "react";
import { Pressable, ScrollView, Switch, View } from "react-native";
import { Text } from "@/components/AppText";
import { useRouter } from "expo-router";
import { useSession } from "@/lib/session";
import { markLegalAccepted } from "@/lib/legal-state";
import { useData } from "@/lib/useData";
import type { LegalDoc } from "@/lib/home";
import { Loading } from "@/components/UI";
import { ContractButton, Paper, contract } from "@/components/Contract";

const LABEL: Record<string, string> = {
  terms: "I agree to the Terms of Service, including binding individual arbitration and the class-action waiver.",
  member: "I agree to the Member Terms.",
  consent: "I have read the Member Consent Form and give my informed consent.",
  clinician: "I agree to the Clinician Services Agreement.",
  organization: "I agree to the Organization Agreement on behalf of my organization.",
  privacy: "I have read the Privacy Policy and Cookie Policy.",
};

/** Blocking screen: accept the current version of every document this account type requires. Contract style. */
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
    <ScrollView style={contract.surround} contentContainerStyle={{ padding: 10, paddingBottom: 40 }}>
      <Paper>
        <Text style={contract.title}>ACCEPTANCE OF TERMS</Text>
        <View style={contract.rule} />
        <Text style={contract.body}>Before you continue, please read each document below and indicate your agreement. Your acceptance is recorded with the document version and date.</Text>
        {docs.map((d, i) => (
          <View key={d.id} style={{ flexDirection: "row", alignItems: "flex-start", gap: 12, borderWidth: 1, borderColor: "#9a9a9a", padding: 12, marginTop: 12 }}>
            <View style={{ flex: 1 }}>
              <Text style={[contract.body, { textAlign: "left" }]}>{i + 1}. {LABEL[d.id] ?? `I agree to the ${d.title}.`}</Text>
              <Pressable onPress={() => router.push(`/legal-doc/${d.id}`)} accessibilityRole="link" style={{ marginTop: 6 }}>
                <Text style={contract.link}>Read the {d.title}</Text>
              </Pressable>
            </View>
            <Switch value={!!checked[d.id]} onValueChange={(v) => setChecked((c) => ({ ...c, [d.id]: v }))} trackColor={{ true: "#000000", false: "#cfcfcf" }} accessibilityLabel={`Agree to the ${d.title}`} />
          </View>
        ))}
        {error && <Text style={[contract.body, { marginTop: 10, fontWeight: "700" }]}>{error}</Text>}
        <View style={{ marginTop: 14 }}>
          <ContractButton label={busy ? "Saving…" : "I agree and continue"} onPress={accept} disabled={!all || busy} />
          <ContractButton label="Sign out instead" onPress={signOut} outline />
        </View>
      </Paper>
    </ScrollView>
  );
}
