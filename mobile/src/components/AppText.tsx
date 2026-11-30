// App-wide typeface: Oswald. React Native has no global font setting, so every screen imports Text and
// TextInput from here instead of react-native. The weight in a style (fontWeight) picks the matching
// Oswald file, nested text inherits its parent's weight, and an explicit fontFamily (for example the
// contract serif on legal documents) is left alone.
import { createContext, forwardRef, useContext, type ComponentProps, type ComponentRef } from "react";
import { StyleSheet, Text as RNText, TextInput as RNTextInput } from "react-native";

export const OSWALD = {
  light: "Oswald_300Light",
  regular: "Oswald_400Regular",
  medium: "Oswald_500Medium",
  semibold: "Oswald_600SemiBold",
  bold: "Oswald_700Bold",
} as const;

export function oswald(weight?: string | number | null) {
  const w = String(weight ?? "400");
  if (w === "bold" || Number(w) >= 700) return OSWALD.bold;
  if (w === "600") return OSWALD.semibold;
  if (w === "500") return OSWALD.medium;
  if (Number(w) > 0 && Number(w) <= 300) return OSWALD.light;
  return OSWALD.regular;
}

const Weight = createContext<string | null>(null);

export const Text = forwardRef<ComponentRef<typeof RNText>, ComponentProps<typeof RNText>>(function Text(props, ref) {
  const parent = useContext(Weight);
  const flat = StyleSheet.flatten(props.style) ?? {};
  if (flat.fontFamily) return <RNText ref={ref} {...props} />;
  const w = flat.fontWeight != null ? String(flat.fontWeight) : parent ?? "400";
  return (
    <Weight.Provider value={w}>
      <RNText ref={ref} {...props} style={[props.style, { fontFamily: oswald(w), fontWeight: "normal" }]} />
    </Weight.Provider>
  );
});

export const TextInput = forwardRef<ComponentRef<typeof RNTextInput>, ComponentProps<typeof RNTextInput>>(function TextInput(props, ref) {
  const flat = StyleSheet.flatten(props.style) ?? {};
  return <RNTextInput ref={ref} {...props} style={flat.fontFamily ? props.style : [props.style, { fontFamily: oswald(flat.fontWeight), fontWeight: "normal" }]} />;
});
