/**
 * Canonical campuses for counting and campaign targeting.
 * The network list matches site.config campuses. UCLA, Illinois, and UC Berkeley
 * are included because brands ask for them even though they are not on the
 * public campus grid yet. Aliases collapse "UF" / "UCLA" / "UIUC" onto one key.
 */

export type Campus = { key: string; label: string };

type CampusDef = { key: string; label: string; aliases?: string[] };

const NETWORK: CampusDef[] = [
  { key: "ohio-state", label: "Ohio State", aliases: ["ohio state university", "the ohio state university"] },
  { key: "wisconsin", label: "Wisconsin", aliases: ["university of wisconsin", "university of wisconsin madison", "uw madison"] },
  { key: "minnesota", label: "Minnesota", aliases: ["university of minnesota"] },
  { key: "iowa", label: "Iowa", aliases: ["university of iowa"] },
  { key: "michigan-state", label: "Michigan State", aliases: ["michigan state university", "msu"] },
  { key: "nebraska", label: "Nebraska", aliases: ["university of nebraska", "university of nebraska lincoln"] },
  { key: "kansas", label: "Kansas", aliases: ["university of kansas", "ku"] },
  { key: "florida", label: "Florida", aliases: ["uf", "university of florida"] },
  { key: "usf", label: "USF", aliases: ["university of south florida", "usf tampa"] },
  { key: "tulane", label: "Tulane", aliases: ["tulane university"] },
  { key: "lsu", label: "LSU", aliases: ["louisiana state", "louisiana state university"] },
  { key: "ole-miss", label: "Ole Miss", aliases: ["university of mississippi", "olemiss"] },
  { key: "south-carolina", label: "South Carolina", aliases: ["university of south carolina", "usc columbia"] },
  { key: "nc-state", label: "NC State", aliases: ["north carolina state", "north carolina state university", "ncsu"] },
  { key: "syracuse", label: "Syracuse", aliases: ["syracuse university"] },
  { key: "rutgers", label: "Rutgers", aliases: ["rutgers university"] },
  { key: "maryland", label: "Maryland", aliases: ["university of maryland", "umd"] },
  { key: "smu", label: "SMU", aliases: ["southern methodist", "southern methodist university"] },
  {
    key: "ut-austin",
    label: "UT Austin",
    aliases: ["ut austin", "university of texas at austin", "university of texas austin", "utexas"],
  },
  { key: "arizona-state", label: "Arizona State", aliases: ["arizona state university", "asu"] },
  { key: "san-diego-state", label: "San Diego State", aliases: ["san diego state university", "sdsu"] },
  {
    key: "ucla",
    label: "UCLA",
    aliases: ["university of california los angeles", "university of california at los angeles", "uc los angeles"],
  },
  {
    key: "illinois",
    label: "Illinois",
    aliases: [
      "uiuc",
      "university of illinois",
      "university of illinois urbana champaign",
      "university of illinois at urbana champaign",
    ],
  },
  {
    key: "uc-berkeley",
    label: "UC Berkeley",
    aliases: ["uc berkeley", "berkeley", "university of california berkeley", "university of california at berkeley", "cal"],
  },
];

function squash(input: string): string {
  return input
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

const BY_ALIAS = new Map<string, Campus>();
for (const campus of NETWORK) {
  const record = { key: campus.key, label: campus.label };
  BY_ALIAS.set(squash(campus.label), record);
  BY_ALIAS.set(squash(campus.key.replace(/-/g, " ")), record);
  for (const alias of campus.aliases ?? []) BY_ALIAS.set(squash(alias), record);
}

function lookup(squashed: string): Campus | null {
  const direct = BY_ALIAS.get(squashed);
  if (direct) return direct;
  const stripped = squashed.replace(/^(the|university of|univ of)\s+/, "");
  if (stripped !== squashed) return BY_ALIAS.get(stripped) ?? null;
  return null;
}

export function campusCatalog(): Campus[] {
  return NETWORK.map((campus) => ({ key: campus.key, label: campus.label }));
}

export function campusByKey(key: string): Campus | null {
  return campusCatalog().find((campus) => campus.key === key) ?? null;
}

/** Group free-text school names so "UF" and "University of Florida" count once. */
export function normalizeCampus(raw: string): { key: string; label: string; matched: boolean } {
  const cleaned = raw.trim().replace(/\s+/g, " ");
  const squashed = squash(cleaned);
  if (!squashed) return { key: "unknown", label: "Unknown campus", matched: false };
  const hit = lookup(squashed);
  if (hit) return { ...hit, matched: true };
  const key = squashed.replace(/\s+/g, "-").slice(0, 80);
  return { key, label: cleaned.slice(0, 120), matched: false };
}

export function campusTargetLabel(scope: "all" | "selected", keys: string[]): string {
  if (scope === "all") return "All campuses";
  if (keys.length === 0) return "No campus selected";
  return keys.map((key) => campusByKey(key)?.label ?? key).join(", ");
}
