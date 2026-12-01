import Link from "next/link";
import type { restrictionsSummary } from "@/lib/restrictions";
import { Icon } from "./art/Icons";

export type RestrictionsView = ReturnType<typeof restrictionsSummary>;

/** Dietary restrictions as clinicians (and the member) see them: must-avoid in red, by-choice in green. */
export function RestrictionsCard({ r, editHref, audience = "staff", compact = false }: { r: RestrictionsView; editHref?: string; audience?: "staff" | "member"; compact?: boolean }) {
  const staff = audience === "staff";
  return (
    <section className="card">
      <div className="flex items-center justify-between gap-3 border-b border-line px-6 py-3">
        <h2 className="flex items-center gap-2 text-sm font-bold">
          <Icon name="shield" className="h-4 w-4 text-bain" />
          Dietary restrictions
        </h2>
        {editHref && <Link href={editHref} className="link text-xs">Edit</Link>}
      </div>
      {r.empty ? (
        <p className="px-6 py-4 text-sm text-slate">
          {staff ? "The member hasn't listed any dietary restrictions. Confirm allergies before recommending specific foods." : "You haven't listed any yet. Add allergies, medical diets and food choices so your clinician can plan around them."}
        </p>
      ) : (
        <div className={`space-y-3 px-6 ${compact ? "py-3" : "py-4"}`}>
          {r.none && !r.forced.some((f) => f.group === "Food allergies") && (
            <p className="text-sm text-ink">
              <strong>No known food allergies</strong>
            </p>
          )}
          {r.forced.length > 0 && (
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-bain">Must avoid or manage</div>
              <ul className="mt-1.5 flex flex-wrap gap-1.5">
                {r.forced.map((f) => (
                  <li key={f.id} title={`${f.group} · ${f.source}`} className="rounded-full border border-bain/40 bg-bain-tint px-2.5 py-1 text-xs font-bold text-bain-dark">
                    {f.label}
                    {f.imported && <span className="ml-1.5 font-normal text-slate">· {f.source.replace(/^From (an |a )?/, "")}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {r.voluntary.length > 0 && (
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-bcg-deep">By choice</div>
              <ul className="mt-1.5 flex flex-wrap gap-1.5">
                {r.voluntary.map((f) => (
                  <li key={f.id} className="rounded-full border border-bcg-deep/30 bg-bcg-tint px-2.5 py-1 text-xs font-bold text-bcg-deep">{f.label}</li>
                ))}
              </ul>
            </div>
          )}
          {r.notes && (
            <p className="whitespace-pre-line rounded-[6px] bg-mist px-3 py-2 text-sm text-ink">
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted">Member notes · </span>
              {r.notes}
            </p>
          )}
          {staff && r.forced.some((f) => f.imported) && <p className="text-xs text-muted">Items marked with a source were read from the member&apos;s health records or reports; the member can remove any that are wrong.</p>}
        </div>
      )}
    </section>
  );
}
