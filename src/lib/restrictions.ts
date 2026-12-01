import "server-only";
// Members' dietary restrictions: what they chose, plus what NutriGoal read from an Epic record, a FHIR or
// C-CDA file, or an uploaded checkup report. Imports only ever add; the member can remove anything.
// Clinicians see the result on every ticket.

import { db, nowIso } from "./db";
import { NO_KNOWN_FOOD_ALLERGIES, SOURCE_LABEL, isKnownRestriction, restrictionInfo, type RestrictionItem, type RestrictionSource } from "./restrictions-options";

export type Restrictions = { items: RestrictionItem[]; notes: string | null; updatedAt: string | null };

export function getRestrictions(userId: string): Restrictions {
  const row = db().prepare("SELECT items_json, notes, updated_at FROM dietary_restrictions WHERE user_id = ?").get(userId) as { items_json: string; notes: string | null; updated_at: string } | undefined;
  if (!row) return { items: [], notes: null, updatedAt: null };
  let items: RestrictionItem[] = [];
  try {
    items = (JSON.parse(row.items_json) as RestrictionItem[]).filter((i) => i && isKnownRestriction(i.id));
  } catch {
    items = [];
  }
  return { items, notes: row.notes, updatedAt: row.updated_at };
}

function write(userId: string, items: RestrictionItem[], notes: string | null) {
  db()
    .prepare(
      `INSERT INTO dietary_restrictions (user_id, items_json, notes, updated_at) VALUES (?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET items_json = excluded.items_json, notes = excluded.notes, updated_at = excluded.updated_at`,
    )
    .run(userId, JSON.stringify(items), notes, nowIso());
}

/** The member's own list replaces what's saved; imported items they kept keep their source. */
export function saveMemberRestrictions(userId: string, ids: string[], otherAllergy: string, notes: string) {
  const current = new Map(getRestrictions(userId).items.map((i) => [i.id, i]));
  const chosen = [...new Set(ids.filter(isKnownRestriction))];
  const other = otherAllergy.trim().slice(0, 200);
  const items: RestrictionItem[] = chosen.map((id) => {
    const prev = current.get(id);
    const item: RestrictionItem = { id, source: prev?.source ?? "member" };
    if (id === "other_allergy") item.detail = other || prev?.detail;
    return item;
  });
  if (other && !chosen.includes("other_allergy")) items.push({ id: "other_allergy", source: "member", detail: other });
  // Allergies and "no known food allergies" can't both be true.
  const hasAllergy = items.some((i) => restrictionInfo(i.id)?.group.id === "allergy");
  write(userId, hasAllergy ? items.filter((i) => i.id !== NO_KNOWN_FOOD_ALLERGIES) : items, notes.trim().slice(0, 1000) || null);
}

/** Add restrictions found in a record or report. Never removes anything the member chose. */
export function mergeImportedRestrictions(userId: string, found: RestrictionItem[], source: RestrictionSource) {
  if (!found.length) return 0;
  const r = getRestrictions(userId);
  const have = new Map(r.items.map((i) => [i.id, i]));
  let added = 0;
  for (const f of found) {
    const prev = have.get(f.id);
    if (!prev) {
      have.set(f.id, { id: f.id, source, ...(f.detail ? { detail: f.detail } : {}) });
      added++;
    } else if (f.id === "other_allergy" && f.detail && !(prev.detail ?? "").toLowerCase().includes(f.detail.toLowerCase())) {
      prev.detail = [prev.detail, f.detail].filter(Boolean).join(", ").slice(0, 200);
      added++;
    }
  }
  const items = [...have.values()];
  const hasAllergy = items.some((i) => restrictionInfo(i.id)?.group.id === "allergy");
  write(userId, hasAllergy ? items.filter((i) => i.id !== NO_KNOWN_FOOD_ALLERGIES) : items, r.notes);
  return added;
}

/** Grouped for display: what to avoid (forced) and preferences (by choice). */
export function restrictionsSummary(r: Restrictions) {
  const label = (i: RestrictionItem) => (i.id === NO_KNOWN_FOOD_ALLERGIES ? "No known food allergies" : i.id === "other_allergy" && i.detail ? `Allergy: ${i.detail}` : restrictionInfo(i.id)?.label ?? i.id);
  const entry = (i: RestrictionItem) => ({ id: i.id, label: label(i), source: SOURCE_LABEL[i.source], imported: i.source !== "member", group: restrictionInfo(i.id)?.group.label ?? "Allergies" });
  const forced = r.items.filter((i) => restrictionInfo(i.id)?.group.kind === "forced").map(entry);
  const voluntary = r.items.filter((i) => restrictionInfo(i.id)?.group.kind === "voluntary").map(entry);
  const none = r.items.some((i) => i.id === NO_KNOWN_FOOD_ALLERGIES);
  return { forced, voluntary, none, notes: r.notes, empty: !r.items.length && !r.notes };
}

// ---------- Reading restrictions from records and reports ----------

const ALLERGENS: [RegExp, string][] = [
  [/\bpeanuts?\b|\bgroundnuts?\b/, "peanut"],
  [/\btree ?nuts?\b|\balmonds?\b|\bcashews?\b|\bwalnuts?\b|\bpecans?\b|\bpistachios?\b|\bhazelnuts?\b|\bmacadamias?\b|\bbrazil nuts?\b/, "tree_nut"],
  [/\bmilk\b|\bdairy\b|\bcasein\b|\bwhey\b|\bcow'?s milk\b/, "milk"],
  [/\beggs?\b/, "egg"],
  [/\bwheat\b/, "wheat"],
  [/\bsoy\b|\bsoya\b|\bsoybeans?\b/, "soy"],
  [/\bshellfish\b|\bshrimp\b|\bprawns?\b|\bcrab\b|\blobster\b|\bclams?\b|\boysters?\b|\bmussels?\b|\bscallops?\b|\bcrustacean/, "shellfish"],
  [/\bfish\b|\bsalmon\b|\btuna\b|\bcod\b|\btilapia\b|\bhalibut\b/, "fish"],
  [/\bsesame\b/, "sesame"],
  [/\bmustard\b/, "mustard"],
  [/\bcorn\b|\bmaize\b/, "corn"],
  [/\bsulfites?\b|\bsulphites?\b/, "sulfites"],
];

const CONDITIONS: [RegExp, string][] = [
  [/lactose intoleran/, "lactose"],
  [/\bceliac\b|\bcoeliac\b/, "celiac"],
  [/gluten (sensitivity|intoleran)|non-?celiac gluten/, "gluten_sensitivity"],
  [/irritable bowel|\bibs\b|low[- ]fodmap/, "fodmap"],
  [/fructose (intoleran|malabsorption)/, "fructose"],
  [/histamine intoleran/, "histamine"],
  [/low[- ]sodium|sodium[- ]restrict|\bhypertension\b|high blood pressure/, "low_sodium"],
  [/\b(type (1|2|i|ii)) diabetes\b|diabetes mellitus|\bt[12]dm\b|\bprediabetes\b/, "diabetes"],
  [/chronic kidney disease|\bckd\b|renal (disease|insufficiency|failure)|\bdialysis\b/, "renal"],
  [/hyperlipidemia|hypercholesterolemia|coronary artery disease|heart failure|\bcad\b/, "heart"],
  [/pancreatitis|gallbladder|cholecystitis|gallstones/, "low_fat"],
  [/\bgout\b|hyperuricemia/, "gout"],
  [/\bgerd\b|gastroesophageal reflux|acid reflux/, "gerd"],
  [/\bpregnan(t|cy)\b/, "pregnancy"],
  [/dysphagia|difficulty swallowing/, "texture"],
];

const MEDICATIONS: [RegExp, string][] = [
  [/\bwarfarin\b|\bcoumadin\b|\bjantoven\b/, "warfarin"],
  [/\bphenelzine\b|\bnardil\b|\btranylcypromine\b|\bparnate\b|\bisocarboxazid\b|\bmarplan\b|\bselegiline\b|\bemsam\b/, "maoi"],
  [/\batorvastatin\b|\blipitor\b|\bsimvastatin\b|\bzocor\b|\blovastatin\b|\bfelodipine\b|\bnifedipine\b|\bamiodarone\b/, "grapefruit"],
  [/\blevothyroxine\b|\bsynthroid\b|\blevoxyl\b|\bunithroid\b|\beuthyrox\b/, "levothyroxine"],
  [/\bsemaglutide\b|\bozempic\b|\bwegovy\b|\brybelsus\b|\btirzepatide\b|\bmounjaro\b|\bzepbound\b|\bliraglutide\b|\bvictoza\b|\bsaxenda\b|\bdulaglutide\b|\btrulicity\b/, "glp1"],
  [/\bmetronidazole\b|\bflagyl\b|\bdisulfiram\b|\bantabuse\b/, "alcohol_med"],
];

const NO_FOOD_ALLERGY = /no known (food )?allergies|\bnkfa\b|\bnka\b|no food allergies/;

const uniq = (items: RestrictionItem[]) => {
  const m = new Map<string, RestrictionItem>();
  for (const i of items) if (!m.has(i.id)) m.set(i.id, i);
  return [...m.values()];
};

/** Allergens named in an allergy list ("Allergies: peanuts, shellfish"). */
function allergensIn(text: string, source: RestrictionSource): RestrictionItem[] {
  const out: RestrictionItem[] = [];
  for (const [re, id] of ALLERGENS) if (re.test(text)) out.push({ id, source });
  return out;
}

// Lines that mention a condition without the member having it ("family history of diabetes", "denies").
const NEGATED = /family history|\bfh\b|no history of|denies|negative for|ruled out|screening for|no evidence of|\bnot\b.*\b(diagnosed|present)\b/;
const LABEL_LINE = /^[a-z][a-z /&()-]{2,30}:/;
const SECTION_TITLE = /^(problems?|problem list|medications?|current medications|results|labs?|vital signs|vitals|social history|family history|plan|assessment|immunizations|procedures|encounters|diagnos[a-z]*|history)\b/;

/** Read restrictions from report text. Allergens count only inside an allergy section, to avoid "eat more fish". */
export function detectRestrictionsInText(raw: string, source: RestrictionSource = "report"): RestrictionItem[] {
  const lines = raw.toLowerCase().split(/\r?\n/).map((l) => l.replace(/\s+/g, " ").trim());
  const out: RestrictionItem[] = [];
  lines.forEach((line, i) => {
    if (!/allerg/.test(line) || /\b(drug|medication) allerg/.test(line)) return;
    const parts = [line];
    // A heading ("Allergies" / "Allergies:") with the list on the lines below it.
    if (/allerg[a-z]*\s*:?$/.test(line)) {
      for (let j = i + 1; j < Math.min(lines.length, i + 8); j++) {
        const l = lines[j];
        if (!l || SECTION_TITLE.test(l) || (LABEL_LINE.test(l) && !/allerg/.test(l))) break;
        parts.push(l);
      }
    }
    const section = parts.join(" ");
    const hits = allergensIn(section, source);
    if (NO_FOOD_ALLERGY.test(section) && !hits.length) out.push({ id: NO_KNOWN_FOOD_ALLERGIES, source });
    out.push(...hits);
    if (/lactose/.test(section)) out.push({ id: "lactose", source });
    if (/gluten|celiac/.test(section)) out.push({ id: "celiac", source });
  });
  for (const line of lines) {
    if (!line || NEGATED.test(line)) continue;
    // Inline mentions: "peanut allergy", "allergic to shellfish".
    for (const m of line.match(/allergic to ([a-z ,/&-]{3,80})|([a-z-]+(?: [a-z-]+)?) allergy/g) ?? []) out.push(...allergensIn(m, source));
    for (const [re, id] of CONDITIONS) if (re.test(line)) out.push({ id, source });
    for (const [re, id] of MEDICATIONS) if (re.test(line)) out.push({ id, source });
  }
  return uniq(out);
}

const DIETS: [RegExp, string][] = [
  [/\bvegan\b/, "vegan"],
  [/\bvegetarian\b/, "vegetarian"],
  [/\bpescatarian\b/, "pescatarian"],
  [/\bhalal\b/, "halal"],
  [/\bkosher\b/, "kosher"],
  [/\bketo(genic)?\b/, "keto"],
  [/low[- ]carb/, "low_carb"],
  [/low[- ]fat/, "low_fat"],
  [/low[- ](fiber|residue)/, "low_fiber"],
  [/\b(puree|pureed|mechanical soft|minced|soft diet|thickened liquids)\b/, "texture"],
];

/** Restrictions from lists someone (or an AI reader) pulled out of a scanned record. */
export function restrictionsFromLists(lists: { foodAllergies: string[]; conditions: string[]; medications: string[]; diets: string[] }, source: RestrictionSource): RestrictionItem[] {
  const out: RestrictionItem[] = [];
  for (const raw of lists.foodAllergies) {
    const a = raw.toLowerCase().trim();
    if (!a) continue;
    if (NO_FOOD_ALLERGY.test(a)) out.push({ id: NO_KNOWN_FOOD_ALLERGIES, source });
    else if (/lactose/.test(a)) out.push({ id: "lactose", source });
    else if (/gluten|celiac/.test(a)) out.push({ id: "celiac", source });
    else {
      const hits = allergensIn(a, source);
      out.push(...(hits.length ? hits : [{ id: "other_allergy", source, detail: a.slice(0, 60) }]));
    }
  }
  const text = [...lists.conditions, ...lists.medications, ...lists.diets.map((d) => `${d} diet`)].join("\n");
  out.push(...detectRestrictionsInText(text, source).filter((i) => restrictionInfo(i.id)?.group.id !== "allergy"));
  for (const d of lists.diets) for (const [re, id] of DIETS) if (re.test(d.toLowerCase())) out.push({ id, source });
  return uniq(out);
}

type Coding = { system?: string; code?: string; display?: string };
type Concept = { text?: string; coding?: Coding[] };
const conceptText = (c?: Concept) => [c?.text, ...(c?.coding ?? []).map((x) => x.display)].filter(Boolean).join(" ").toLowerCase();
const active = (c?: Concept) => !c || (c.coding ?? []).every((x) => !x.code || x.code === "active");

/** Restrictions from FHIR R4: AllergyIntolerance, Condition and MedicationRequest/Statement resources. */
export function restrictionsFromFhir(json: unknown, source: RestrictionSource = "record"): RestrictionItem[] {
  const resources: Record<string, unknown>[] = [];
  const collect = (r: unknown) => {
    if (!r || typeof r !== "object") return;
    const o = r as { resourceType?: string; entry?: { resource?: unknown }[] };
    if (o.resourceType === "Bundle" && Array.isArray(o.entry)) o.entry.forEach((e) => collect(e.resource));
    else if (o.resourceType) resources.push(o as Record<string, unknown>);
  };
  if (Array.isArray(json)) json.forEach(collect);
  else collect(json);

  const out: RestrictionItem[] = [];
  for (const r of resources) {
    const type = r.resourceType as string;
    if (type === "AllergyIntolerance") {
      if (!active(r.clinicalStatus as Concept)) continue;
      const verification = ((r.verificationStatus as Concept | undefined)?.coding ?? []).map((x) => x.code);
      if (verification.some((c) => c === "refuted" || c === "entered-in-error")) continue;
      const categories = (r.category as string[] | undefined) ?? [];
      const name = conceptText(r.code as Concept);
      if (!name) continue;
      if (/no known (food )?allerg|nkfa|nka\b/.test(name)) {
        out.push({ id: NO_KNOWN_FOOD_ALLERGIES, source });
        continue;
      }
      const hits = allergensIn(name, source);
      const intolerance = (r.type as string | undefined) === "intolerance";
      if (/lactose/.test(name)) out.push({ id: "lactose", source });
      else if (/gluten|celiac/.test(name)) out.push({ id: intolerance ? "gluten_sensitivity" : "celiac", source });
      else if (hits.length) out.push(...hits);
      else if (categories.includes("food")) out.push({ id: "other_allergy", source, detail: name.slice(0, 60) });
    } else if (type === "Condition") {
      if (!active(r.clinicalStatus as Concept)) continue;
      const name = conceptText(r.code as Concept);
      for (const [re, id] of CONDITIONS) if (re.test(name)) out.push({ id, source });
    } else if (type === "MedicationRequest" || type === "MedicationStatement") {
      const status = r.status as string | undefined;
      if (status && !["active", "on-hold", "intended"].includes(status)) continue;
      const name = conceptText(r.medicationCodeableConcept as Concept) || String((r.medicationReference as { display?: string } | undefined)?.display ?? "").toLowerCase();
      for (const [re, id] of MEDICATIONS) if (re.test(name)) out.push({ id, source });
    }
  }
  return uniq(out);
}

/** Restrictions from a C-CDA document: read its text, then apply the report rules. */
export function restrictionsFromCcda(xml: string, source: RestrictionSource = "record"): RestrictionItem[] {
  const text = xml
    .replace(/<[^>]+>/g, "\n")
    .replace(/&[a-z]+;/g, " ")
    .replace(/\n\s*(?=\n)/g, "");
  return detectRestrictionsInText(text, source);
}
