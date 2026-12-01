import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth";
import { db } from "@/lib/db";
import { getDemographics } from "@/lib/demographics";
import { clinicianAreas } from "@/lib/expert-match";
import { PageHeader } from "@/components/ui";
import { ExpertiseForm } from "./ExpertiseForm";

export const metadata: Metadata = { title: "My expertise" };

export default async function StaffProfilePage() {
  const user = await requireStaff(["clinician"]);
  const row = db().prepare("SELECT expert_areas, specialties, license_info FROM users WHERE id = ?").get(user.id) as { expert_areas: string | null; specialties: string | null; license_info: string | null };
  const lic = row.license_info ? (JSON.parse(row.license_info) as { state?: string; license?: string }) : null;
  return (
    <div className="max-w-3xl">
      <PageHeader eyebrow="Matching" title="My expertise">
        NutriGoal matches goal tickets and Support Pack members to you using these areas, your languages and your license state
        {lic?.state ? ` (${lic.state})` : ""}. Physicians or dietitians are chosen first by the routing rules, then the best match within that group.
      </PageHeader>
      <section className="card p-6">
        <ExpertiseForm areas={clinicianAreas(row)} goals={JSON.parse(row.specialties ?? "[]") as string[]} languages={getDemographics(user.id)?.languages ?? ""} />
      </section>
    </div>
  );
}
