import { useEffect } from "react";
import { Stack, useRouter } from "expo-router";
import { setupNotificationHandling } from "@/lib/push";
import { Oswald_300Light, Oswald_400Regular, Oswald_500Medium, Oswald_600SemiBold, Oswald_700Bold, useFonts } from "@expo-google-fonts/oswald";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { SessionProvider } from "@/lib/session";
import { PlayerProvider } from "@/lib/player";
import { MiniPlayer } from "@/components/Player";
import { C } from "@/lib/theme";

export default function RootLayout() {
  const router = useRouter();
  const [fontsReady] = useFonts({ Oswald_300Light, Oswald_400Regular, Oswald_500Medium, Oswald_600SemiBold, Oswald_700Bold });
  useEffect(() => {
    let cleanup = () => {};
    setupNotificationHandling(() => router.push("/alerts")).then((c) => (cleanup = c));
    return () => cleanup();
  }, [router]);
  if (!fontsReady) return null;
  return (
    <SafeAreaProvider>
      <SessionProvider>
        <PlayerProvider>
          <StatusBar style="dark" />
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: C.mist },
              headerShadowVisible: false,
              headerTintColor: C.greenDeep,
              headerTitleStyle: { fontFamily: "Oswald_600SemiBold", color: C.ink },
              headerBackButtonDisplayMode: "minimal",
              contentStyle: { backgroundColor: C.mist },
            }}
          >
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="tickets/[id]" options={{ title: "Ticket" }} />
            <Stack.Screen name="new-ticket" options={{ title: "New goal ticket" }} />
            <Stack.Screen name="respond/[id]" options={{ title: "Write response" }} />
            <Stack.Screen name="weigh-in" options={{ title: "Log weight" }} />
            <Stack.Screen name="assistant" options={{ title: "Ask NutriGoal" }} />
            <Stack.Screen name="avatar" options={{ title: "Edit avatar" }} />
            <Stack.Screen name="restrictions" options={{ title: "Dietary restrictions" }} />
            <Stack.Screen name="support" options={{ title: "Support Pack" }} />
            <Stack.Screen name="mini-requests" options={{ title: "Mini-requests" }} />
            <Stack.Screen name="legal" options={{ title: "Our terms", headerBackVisible: false, gestureEnabled: false, headerStyle: { backgroundColor: "#ffffff" }, headerTitleStyle: { color: "#000000" } }} />
            <Stack.Screen name="legal-docs" options={{ title: "Terms and policies", headerStyle: { backgroundColor: "#ffffff" }, headerTintColor: "#000000", headerTitleStyle: { color: "#000000" } }} />
            <Stack.Screen name="legal-doc/[id]" options={{ title: "Legal document" }} />
          </Stack>
          <MiniPlayer />
        </PlayerProvider>
      </SessionProvider>
    </SafeAreaProvider>
  );
}
