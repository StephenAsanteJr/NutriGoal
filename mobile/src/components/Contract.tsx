// Legal documents in the app look like printed contracts: black serif type on white paper, no brand colours.
import { Platform, Pressable, StyleSheet, View } from "react-native";
import { Text } from "@/components/AppText";

export const CONTRACT_FONT = Platform.select({ ios: "Times New Roman", android: "serif", default: "serif" });
export const CONTRACT_BOLD = Platform.select({ ios: "TimesNewRomanPS-BoldMT", android: "serif", default: "serif" });

export const contract = StyleSheet.create({
  surround: { backgroundColor: "#ededed" },
  paper: { backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#cfcfcf", paddingHorizontal: 22, paddingVertical: 30, marginVertical: 10 },
  org: { fontFamily: CONTRACT_FONT, fontSize: 12, letterSpacing: 2.5, textAlign: "center", color: "#000" },
  title: { fontFamily: CONTRACT_BOLD, fontWeight: Platform.OS === "android" ? "700" : undefined, fontSize: 20, letterSpacing: 1, textAlign: "center", color: "#000", marginTop: 8 },
  meta: { fontFamily: CONTRACT_FONT, fontSize: 13, textAlign: "center", color: "#000", marginTop: 4 },
  rule: { height: 1, backgroundColor: "#000", marginVertical: 18 },
  body: { fontFamily: CONTRACT_FONT, fontSize: 15, lineHeight: 23, color: "#000", textAlign: "justify" },
  heading: { fontFamily: CONTRACT_BOLD, fontWeight: Platform.OS === "android" ? "700" : undefined, fontSize: 15, color: "#000", marginTop: 18, marginBottom: 6 },
  link: { fontFamily: CONTRACT_FONT, fontSize: 15, color: "#000", textDecorationLine: "underline" },
});

export function ContractButton({ label, onPress, disabled, outline }: { label: string; onPress: () => void; disabled?: boolean; outline?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" style={({ pressed }) => ({ borderWidth: 1, borderColor: "#000", backgroundColor: outline ? "#fff" : "#000", paddingVertical: 14, alignItems: "center", marginTop: 10, opacity: disabled ? 0.45 : pressed ? 0.8 : 1 })}>
      <Text style={{ fontFamily: CONTRACT_BOLD, fontWeight: Platform.OS === "android" ? "700" : undefined, color: outline ? "#000" : "#fff", fontSize: 15 }}>{label}</Text>
    </Pressable>
  );
}

export function Paper({ children }: { children: React.ReactNode }) {
  return <View style={contract.paper}>{children}</View>;
}
