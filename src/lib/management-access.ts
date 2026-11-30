// Who may hold a NutriGoal management account. The approved addresses live in the server setting
// NUTRIGOAL_MANAGEMENT_EMAILS (comma-separated, case-insensitive), not in the code, so they never appear
// in the public repository. With the setting empty, nobody can sign up or sign in as management.

export function managementEmails() {
  return new Set(
    (process.env.NUTRIGOAL_MANAGEMENT_EMAILS ?? "")
      .split(/[\s,;]+/)
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  );
}

export const isManagementEmail = (email: string | null | undefined) => !!email && managementEmails().has(email.trim().toLowerCase());

/** A management account whose email isn't approved is treated as signed out everywhere. */
export const managementBlocked = (user: { role: string; email: string }) => user.role === "manager" && !isManagementEmail(user.email);

export const MANAGEMENT_DENIED = "This email address doesn't have NutriGoal management access.";
