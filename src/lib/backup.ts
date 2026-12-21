import "server-only";
// Daily database backups. Once a day the server makes a consistent copy of the live SQLite database with the
// online backup API (safe while people are using the site), checks it, and keeps the newest seven in
// <data dir>/backups. They sit on the same disk as the database, so they undo mistakes, not a lost disk:
// download a copy now and then, and rely on the host's volume snapshots, which also cover uploaded reports.

import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { DATA_DIR, db } from "./db";

export const BACKUP_DIR = path.join(DATA_DIR, "backups");
export const BACKUPS_KEPT = 7;
const NAME = /^nutrigoal-\d{4}-\d{2}-\d{2}\.db$/;
const FIRST_CHECK_MS = 60_000;
const CHECK_EVERY_MS = 3600_000;

export type BackupFile = { name: string; day: string; bytes: number; at: string };

/** Newest first. */
export function listBackups(): BackupFile[] {
  let names: string[];
  try {
    names = fs.readdirSync(BACKUP_DIR);
  } catch {
    return [];
  }
  return names
    .filter((n) => NAME.test(n))
    .sort()
    .reverse()
    .map((name) => {
      const s = fs.statSync(path.join(BACKUP_DIR, name));
      return { name, day: name.slice(10, 20), bytes: s.size, at: s.mtime.toISOString() };
    });
}

/** Full path of a backup, or null if the name isn't one of ours. */
export function backupPath(name: string) {
  return NAME.test(name) && listBackups().some((b) => b.name === name) ? path.join(BACKUP_DIR, name) : null;
}

/** Back up now as today's copy (UTC), then delete all but the newest seven. */
export async function runBackup(now = new Date()) {
  fs.mkdirSync(BACKUP_DIR, { recursive: true, mode: 0o700 });
  const conn = db();
  const size = (conn.pragma("page_count", { simple: true }) as number) * (conn.pragma("page_size", { simple: true }) as number);
  const disk = fs.statfsSync(BACKUP_DIR);
  // Never let backups fill the disk the live database needs to keep working.
  if (disk.bavail * disk.bsize < size * 2 + 20 * 1024 * 1024) throw new Error("Not enough free disk space for a backup.");

  const name = `nutrigoal-${now.toISOString().slice(0, 10)}.db`;
  const partial = path.join(BACKUP_DIR, `${name}.partial`);
  fs.rmSync(partial, { force: true });
  try {
    await conn.backup(partial);
    const copy = new Database(partial);
    try {
      copy.pragma("journal_mode = DELETE"); // one self-contained file, with no -wal beside it
      const check = copy.pragma("quick_check", { simple: true });
      if (check !== "ok") throw new Error(`Backup failed its integrity check: ${check}`);
    } finally {
      copy.close();
    }
    fs.chmodSync(partial, 0o600);
    fs.renameSync(partial, path.join(BACKUP_DIR, name));
  } catch (e) {
    fs.rmSync(partial, { force: true });
    throw e;
  }
  for (const old of listBackups().slice(BACKUPS_KEPT)) fs.rmSync(path.join(BACKUP_DIR, old.name), { force: true });
  return name;
}

type GlobalWithBackups = typeof globalThis & { __nutrigoalBackups?: NodeJS.Timeout };

/** Called once at server start (src/instrumentation.ts): back up if today's copy is missing, checking hourly. */
export function startDailyBackups() {
  const g = globalThis as GlobalWithBackups;
  if (g.__nutrigoalBackups || process.env.NUTRIGOAL_BACKUPS === "off") return;
  const check = async () => {
    try {
      if (listBackups()[0]?.day === new Date().toISOString().slice(0, 10)) return;
      console.log(`[backup] saved ${await runBackup()}`);
    } catch (e) {
      console.error("[backup] failed; will try again in an hour", e);
    }
  };
  setTimeout(check, FIRST_CHECK_MS).unref();
  g.__nutrigoalBackups = setInterval(check, CHECK_EVERY_MS);
  g.__nutrigoalBackups.unref();
}
