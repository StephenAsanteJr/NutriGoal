// Small animated illustrations for the app, matching the website's icon style and colours:
// floating icon bubbles, a pulsing halo and friendly empty states. Motion stops when the phone's
// "Reduce motion" setting is on.
import { useEffect, useState } from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import { AccessibilityInfo, Animated, Easing, View, type StyleProp, type ViewStyle } from "react-native";
import { Text } from "@/components/AppText";
import { C } from "@/lib/theme";
import type { IconName } from "./Rows";

export function useReduceMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce).catch(() => {});
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduce);
    return () => sub.remove();
  }, []);
  return reduce;
}

/** Gently bobs its children up and down. */
export function Floaty({ children, delay = 0, distance = 6, duration = 2600, style }: { children: React.ReactNode; delay?: number; distance?: number; duration?: number; style?: StyleProp<ViewStyle> }) {
  const reduce = useReduceMotion();
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduce) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: duration / 2, delay, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration: duration / 2, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [reduce, v, delay, duration]);
  return <Animated.View style={[style, { transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -distance] }) }] }]}>{children}</Animated.View>;
}

const TONE = { green: { bg: C.greenTint, fg: C.greenDeep }, red: { bg: C.redTint, fg: C.red }, white: { bg: C.white, fg: C.greenDeep }, whiteRed: { bg: C.white, fg: C.red } } as const;

/** An Ionicon in a soft circle. */
export function IconBubble({ icon, tone = "green", size = 56 }: { icon: IconName; tone?: keyof typeof TONE; size?: number }) {
  const t = TONE[tone];
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: t.bg, alignItems: "center", justifyContent: "center", shadowColor: "#000", shadowOpacity: tone.startsWith("white") ? 0.12 : 0, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: tone.startsWith("white") ? 3 : 0 }}>
      <Ionicons name={icon} size={size * 0.46} color={t.fg} />
    </View>
  );
}

/** A soft ring that keeps expanding and fading behind an icon. */
export function PulseHalo({ size = 42, color = "rgba(255,255,255,0.6)" }: { size?: number; color?: string }) {
  const reduce = useReduceMotion();
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduce) return;
    const loop = Animated.loop(Animated.timing(v, { toValue: 1, duration: 2200, easing: Easing.out(Easing.quad), useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [reduce, v]);
  if (reduce) return null;
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: "absolute", width: size, height: size, borderRadius: size / 2, borderWidth: 2, borderColor: color,
        opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.9, 0] }),
        transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.7] }) }],
      }}
    />
  );
}

/** Sign-in illustration: a plate of good food at the centre, care icons drifting around it. */
export function HeroCluster() {
  const orbit: { icon: IconName; tone: keyof typeof TONE; x: number; y: number; delay: number }[] = [
    { icon: "heart", tone: "whiteRed", x: -96, y: -30, delay: 0 },
    { icon: "leaf", tone: "white", x: 92, y: -44, delay: 500 },
    { icon: "medkit", tone: "white", x: -78, y: 50, delay: 900 },
    { icon: "time", tone: "whiteRed", x: 86, y: 44, delay: 1300 },
  ];
  return (
    <View style={{ height: 170, alignItems: "center", justifyContent: "center", marginTop: 6 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={{ position: "absolute", width: 150, height: 150, borderRadius: 75, borderWidth: 1, borderColor: C.line }} />
      <View style={{ position: "absolute", width: 210, height: 210, borderRadius: 105, borderWidth: 1, borderColor: C.line, opacity: 0.6 }} />
      <Floaty distance={5} duration={3200}>
        <IconBubble icon="nutrition" tone="green" size={86} />
      </Floaty>
      {orbit.map((o) => (
        <View key={o.icon} style={{ position: "absolute", transform: [{ translateX: o.x }, { translateY: o.y }] }}>
          <Floaty delay={o.delay} distance={7}>
            <IconBubble icon={o.icon} tone={o.tone} size={44} />
          </Floaty>
        </View>
      ))}
    </View>
  );
}

/** Friendly empty state: a floating icon, a short title and one line of help. */
export function EmptyState({ icon, title, body, tone = "green" }: { icon: IconName; title: string; body?: string; tone?: "green" | "red" }) {
  return (
    <View style={{ alignItems: "center", paddingVertical: 28, paddingHorizontal: 16 }}>
      <Floaty>
        <IconBubble icon={icon} tone={tone} size={72} />
      </Floaty>
      <Text style={{ color: C.ink, fontWeight: "600", fontSize: 18, marginTop: 14, textAlign: "center" }}>{title}</Text>
      {body ? <Text style={{ color: C.muted, fontSize: 14, marginTop: 4, textAlign: "center" }}>{body}</Text> : null}
    </View>
  );
}
