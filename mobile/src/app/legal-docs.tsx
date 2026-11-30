import { useEffect, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { Text } from "@/components/AppText";
import { useRouter } from "expo-router";
import { api } from "@/lib/api";
import { Loading } from "@/components/UI";
import { Paper, contract } from "@/components/Contract";

type List = { name: string; effective: string; docs: { id: string; title: string; audience: string }[] };

/** Index of NutriGoal's legal documents, in contract style. */
export default function LegalDocs() {
  const router = useRouter();
  const [data, setData] = useState<List | null>(null);
  useEffect(() => {
    api<List>("legal").then(setData).catch(() => setData({ name: "NutriGoal", effective: "", docs: [] }));
  }, []);
  if (!data) return <Loading />;
  return (
    <ScrollView style={contract.surround} contentContainerStyle={{ padding: 10, paddingBottom: 40 }}>
      <Paper>
        <Text style={contract.org}>{data.name.toUpperCase()}</Text>
        <Text style={contract.title}>LEGAL DOCUMENTS</Text>
        {!!data.effective && <Text style={contract.meta}>Effective Date: {data.effective}</Text>}
        <View style={contract.rule} />
        {data.docs.map((d, i) => (
          <Pressable key={d.id} onPress={() => router.push(`/legal-doc/${d.id}`)} accessibilityRole="link" style={{ flexDirection: "row", paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#cfcfcf" }}>
            <Text style={[contract.body, { width: 28, textAlign: "left" }]}>{i + 1}.</Text>
            <View style={{ flex: 1 }}>
              <Text style={contract.link}>{d.title}</Text>
              <Text style={[contract.body, { fontSize: 13, textAlign: "left" }]}>{d.audience}</Text>
            </View>
          </Pressable>
        ))}
      </Paper>
    </ScrollView>
  );
}
