// The visitor's IP address, used only for rate limits. A visitor can send their own X-Forwarded-For, so on
// Fly.io (which sets FLY_APP_NAME) use Fly-Client-IP, the address Fly's proxy itself saw.
export function clientIp(h: Headers) {
  if (process.env.FLY_APP_NAME) {
    const fly = h.get("fly-client-ip")?.trim();
    if (fly) return fly;
  }
  return (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || null;
}
