import { useEffect } from "react";
import { Stack, useRouter } from "expo-router";
import { setupNotificationHandling } from "@/lib/push";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { SessionProvider } from "@/lib/session";
import { PlayerProvider } from "@/lib/player";
import { MiniPlayer } from "@/components/Player";
import { C } from "@/lib/theme";

export default function RootLayout() {
  const router = useRouter();
  useEffect(() => {
    let cleanup = () => {};
    setupNotificationHandling(() => router.push("/alerts")).then((c) => (cleanup = c));
    return () => cleanup();
  }, [router]);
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
              headerTitleStyle: { fontWeight: "800", color: C.ink },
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
            <Stack.Screen name="legal" options={{ title: "Our terms", headerBackVisible: false, gestureEnabled: false }} />
          </Stack>
          <MiniPlayer />
        </PlayerProvider>
      </SessionProvider>
    </SafeAreaProvider>
  );
}
