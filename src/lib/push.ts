import "server-only";
// Push notifications for the mobile app through Expo's push service. Every in-app alert (lib/data.ts
// notify) is also pushed to the person's devices if they turned push on in the app. The push shows
// only the alert title and a generic line, never health details, because it can appear on a lock screen.

import { db, nowIso } from "./db";

const EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send";
const TOKEN = /^(ExponentPushToken|ExpoPushToken)\[[A-Za-z0-9_-]{10,}\]$/;

export const validPushToken = (t: string) => TOKEN.test(t);

export function registerPushToken(userId: string, token: string, platform: string | null) {
  db()
    .prepare("INSERT INTO push_tokens (token, user_id, platform, created_at) VALUES (?, ?, ?, ?) ON CONFLICT(token) DO UPDATE SET user_id = excluded.user_id, platform = excluded.platform")
    .run(token, userId, platform?.slice(0, 20) ?? null, nowIso());
  db().prepare("UPDATE user_settings SET channel_push = 1 WHERE user_id = ?").run(userId);
}

export function removePushTokens(userId: string, token?: string | null) {
  if (token) db().prepare("DELETE FROM push_tokens WHERE user_id = ? AND token = ?").run(userId, token);
  else db().prepare("DELETE FROM push_tokens WHERE user_id = ?").run(userId);
}

export const pushEnabled = (userId: string) => !!db().prepare("SELECT 1 FROM push_tokens WHERE user_id = ? LIMIT 1").get(userId);

/** Fire-and-forget: send an alert title to the user's devices. Never throws. */
export function sendPush(userId: string, title: string, link?: string | null) {
  try {
    const prefs = db().prepare("SELECT channel_push FROM user_settings WHERE user_id = ?").get(userId) as { channel_push: number } | undefined;
    if (prefs && !prefs.channel_push) return;
    const tokens = (db().prepare("SELECT token FROM push_tokens WHERE user_id = ?").all(userId) as { token: string }[]).map((r) => r.token);
    if (!tokens.length) return;
    const messages = tokens.map((to) => ({ to, title: title.slice(0, 120), body: "Open NutriGoal for details.", sound: "default", data: { link: link ?? null } }));
    const headers: Record<string, string> = { "content-type": "application/json", accept: "application/json" };
    if (process.env.EXPO_ACCESS_TOKEN) headers.authorization = `Bearer ${process.env.EXPO_ACCESS_TOKEN}`;
    void fetch(EXPO_PUSH_URL, { method: "POST", headers, body: JSON.stringify(messages), signal: AbortSignal.timeout(8000) })
      .then((r) => r.json())
      .then((res: { data?: { status: string; details?: { error?: string } }[] }) => {
        // Forget devices Expo says are gone.
        res.data?.forEach((d, i) => {
          if (d.status === "error" && d.details?.error === "DeviceNotRegistered") db().prepare("DELETE FROM push_tokens WHERE token = ?").run(tokens[i]);
        });
        db().prepare(`UPDATE push_tokens SET last_used_at = ? WHERE user_id = ?`).run(nowIso(), userId);
      })
      .catch(() => {});
  } catch {
    // Push is best-effort; the in-app alert is already saved.
  }
}
