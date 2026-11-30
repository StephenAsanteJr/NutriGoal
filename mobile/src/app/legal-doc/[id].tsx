import { ScrollView, View } from "react-native";
import { Text } from "@/components/AppText";
import { Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Loading } from "@/components/UI";
import { Paper, contract } from "@/components/Contract";

type Doc = {
  name: string; effective: string; id: string; title: string; audience: string; version: string; preamble: string;
  sections: { num: string; title: string; paras: { kind: "item" | "para"; label: string; text: string }[] }[];
};

/** One legal document, laid out like a printed contract. Public: no sign-in needed. */
export default function LegalDocument() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [doc, setDoc] = useState<Doc | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    api<Doc>(`legal/${id}`).then(setDoc).catch((e) => setError(e instanceof Error ? e.message : "Couldn't load the document."));
  }, [id]);
  if (error) return <Text style={[contract.body, { padding: 20 }]}>{error}</Text>;
  if (!doc) return <Loading />;
  const policy = doc.id === "privacy" || doc.id === "cookies";
  return (
    <ScrollView style={contract.surround} contentContainerStyle={{ padding: 10, paddingBottom: 40 }}>
      <Stack.Screen options={{ title: doc.title, headerStyle: { backgroundColor: "#ffffff" }, headerTintColor: "#000000", headerTitleStyle: { color: "#000000" } }} />
      <Paper>
        <Text style={contract.org}>{doc.name.toUpperCase()}</Text>
        <Text style={contract.title}>{doc.title.toUpperCase()}</Text>
        <Text style={contract.meta}>Effective Date: {doc.effective} | Version {doc.version}</Text>
        <Text style={[contract.meta, { fontStyle: "italic" }]}>Applies to: {doc.audience}</Text>
        <View style={contract.rule} />
        <Text style={contract.body}>{doc.preamble}</Text>
        {doc.sections.map((s) => (
          <View key={s.num}>
            <Text style={contract.heading}>{s.num}.  {s.title}</Text>
            {s.paras.map((p, i) =>
              p.kind === "item" ? (
                <View key={i} style={{ flexDirection: "row", paddingLeft: 18, marginBottom: 6 }}>
                  <Text style={[contract.body, { width: 28, textAlign: "left" }]}>{p.label}</Text>
                  <Text style={[contract.body, { flex: 1 }]}>{p.text}</Text>
                </View>
              ) : (
                <Text key={i} style={[contract.body, { marginBottom: 8 }]}>{p.text}</Text>
              ),
            )}
          </View>
        ))}
        <Text style={[contract.heading, { marginTop: 28 }]}>{policy ? "ACKNOWLEDGMENT" : "ACKNOWLEDGED AND AGREED"}</Text>
        <Text style={contract.body}>
          {policy
            ? "By using the Services you acknowledge that you have read and understood this Policy."
            : "By switching on agreement to this document and tapping to continue, you agree to it electronically, with the same effect as a handwritten signature. NutriGoal records the version and date of your acceptance."}
        </Text>
        <View style={{ marginTop: 26, borderBottomWidth: 1, borderBottomColor: "#000", paddingBottom: 2 }}>
          <Text style={[contract.body, { fontStyle: "italic" }]}>Accepted electronically</Text>
        </View>
        <Text style={[contract.meta, { textAlign: "left" }]}>Signature</Text>
        <Text style={[contract.meta, { marginTop: 26 }]}>— End of {doc.title} —</Text>
      </Paper>
    </ScrollView>
  );
}
