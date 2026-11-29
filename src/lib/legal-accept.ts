import "server-only";
import { db, nowIso } from "./db";
import { DOCS, REQUIRED, type DocId } from "./legal";

type RoleKey = keyof typeof REQUIRED;

/** Current-version documents this user still has to accept. */
export function pendingDocs(user: { id: string; role: string }): DocId[] {
  const required = REQUIRED[user.role as RoleKey] ?? REQUIRED.member;
  const rows = db().prepare("SELECT doc, version FROM legal_acceptances WHERE user_id = ?").all(user.id) as { doc: string; version: string }[];
  const have = new Set(rows.map((r) => `${r.doc}@${r.version}`));
  return required.filter((d) => !have.has(`${d}@${DOCS[d].version}`));
}

/** Record acceptance of the current version of each document (idempotent). */
export function recordAcceptance(userId: string, docs: DocId[], source: string) {
  const ins = db().prepare("INSERT OR IGNORE INTO legal_acceptances (user_id, doc, version, accepted_at, source) VALUES (?, ?, ?, ?, ?)");
  const now = nowIso();
  db().transaction(() => {
    for (const d of docs) ins.run(userId, d, DOCS[d].version, now, source.slice(0, 40));
  })();
}

export const requiredFor = (role: string) => REQUIRED[role as RoleKey] ?? REQUIRED.member;

export function acceptanceHistory(userId: string) {
  return db().prepare("SELECT doc, version, accepted_at, source FROM legal_acceptances WHERE user_id = ? ORDER BY accepted_at DESC").all(userId) as { doc: DocId; version: string; accepted_at: string; source: string | null }[];
}
