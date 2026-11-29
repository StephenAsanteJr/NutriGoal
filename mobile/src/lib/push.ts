// Push notifications: turned on or off by the member, clinician or manager in the Account tab.
// Loaded lazily so the app still starts in environments without push support (for example Expo Go
// on Android, where Expo removed remote push; it works in Expo Go on iPhone and in installed builds).
import Constants from "expo-constants";
import * as Device from "expo-device";
import { Platform } from "react-native";

type Call = <T>(path: string, body?: unknown) => Promise<T>;

async function notifications() {
  return await import("expo-notifications");
}

/** Show alerts as banners while the app is open, and open Alerts when a notification is tapped. */
export async function setupNotificationHandling(onOpen: (link: string | null) => void) {
  try {
    const N = await notifications();
    N.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }) });
    const sub = N.addNotificationResponseReceivedListener((r) => onOpen((r.notification.request.content.data?.link as string | undefined) ?? null));
    return () => sub.remove();
  } catch {
    return () => {};
  }
}

/** Ask permission, get this device's Expo push token and register it. Returns a message on failure. */
export async function enablePush(call: Call): Promise<{ ok: true } | { ok: false; message: string }> {
  if (Platform.OS === "web") return { ok: false, message: "Push notifications work in the iPhone and Android app." };
  if (!Device.isDevice) return { ok: false, message: "Push notifications need a real phone, not a simulator." };
  try {
    const N = await notifications();
    if (Platform.OS === "android") {
      await N.setNotificationChannelAsync("default", { name: "NutriGoal alerts", importance: N.AndroidImportance.DEFAULT });
    }
    const current = await N.getPermissionsAsync();
    const status = current.granted ? "granted" : (await N.requestPermissionsAsync()).status;
    if (status !== "granted") return { ok: false, message: "Notifications are off for NutriGoal in your phone's Settings. Turn them on there, then try again." };
    const projectId = (Constants.expoConfig?.extra as { eas?: { projectId?: string } } | undefined)?.eas?.projectId ?? Constants.easConfig?.projectId;
    const { data: token } = await N.getExpoPushTokenAsync(projectId ? { projectId } : undefined);
    await call("push/register", { token, platform: Platform.OS });
    return { ok: true };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (/expo go/i.test(msg) || Platform.OS === "android") return { ok: false, message: "Push notifications on Android need the installed NutriGoal app (Expo Go on Android doesn't support them). Alerts still appear in the app." };
    return { ok: false, message: "Couldn't turn on push notifications. Please try again." };
  }
}

export async function disablePush(call: Call) {
  let token: string | null = null;
  try {
    const N = await notifications();
    const projectId = (Constants.expoConfig?.extra as { eas?: { projectId?: string } } | undefined)?.eas?.projectId;
    token = (await N.getExpoPushTokenAsync(projectId ? { projectId } : undefined)).data;
  } catch {
    token = null; // unregister every device for this account instead
  }
  await call("push/unregister", { token });
}
