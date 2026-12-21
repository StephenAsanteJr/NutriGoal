/** Runs once when the server starts. Production only, so local development doesn't write backups. */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.NODE_ENV === "production") {
    const { startDailyBackups } = await import("./lib/backup");
    startDailyBackups();
  }
}
