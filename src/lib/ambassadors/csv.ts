import { normalizePhone } from "@/lib/ambassadors/phone";
import { isCurrentStudent, parseFollowers } from "@/lib/ambassadors/student";
import type { ImportRow } from "@/lib/ambassadors/doc";

export function parseCsv(text: string): { headers: string[]; rows: string[][] } {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const src = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < src.length; i += 1) {
    const char = src[i];
    if (quoted) {
      if (char === '"') {
        if (src[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else quoted = false;
      } else cell += char;
    } else if (char === '"') quoted = true;
    else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (char !== "\r") cell += char;
  }
  if (cell.length || row.length) {
    row.push(cell);
    rows.push(row);
  }
  const kept = rows.filter((line) => line.some((value) => value.trim()));
  const headers = (kept.shift() ?? []).map((header) => header.trim().toLowerCase().replace(/[\s-]+/g, "_"));
  return { headers, rows: kept };
}

const HEADER_MAP: Record<string, keyof ImportRow | "skip"> = {
  full_name: "fullName",
  name: "fullName",
  email: "email",
  phone: "phone",
  mobile: "phone",
  campus: "campusRaw",
  school: "campusRaw",
  grad_year: "gradYear",
  graduation_year: "gradYear",
  instagram: "instagram",
  ig: "instagram",
  tiktok: "tiktok",
  tt: "tiktok",
  ig_followers: "igFollowers",
  instagram_followers: "igFollowers",
  tt_followers: "ttFollowers",
  tiktok_followers: "ttFollowers",
  greek: "greekOrg",
  greek_org: "greekOrg",
  greek_organization: "greekOrg",
  clubs: "clubs",
  orgs: "clubs",
  organizations: "clubs",
};

export function csvToImportRows(text: string): { rows: ImportRow[]; errors: { row: number; message: string }[] } {
  if (text.length > 1_500_000) return { rows: [], errors: [{ row: 1, message: "CSV is too large." }] };
  const parsed = parseCsv(text);
  if (!parsed.headers.length) return { rows: [], errors: [{ row: 1, message: "Add a header row." }] };
  const errors: { row: number; message: string }[] = [];
  const rows: ImportRow[] = [];
  const limited = parsed.rows.slice(0, 2000);
  if (parsed.rows.length > 2000) errors.push({ row: 2001, message: "Only the first 2000 rows were read." });

  limited.forEach((cells, index) => {
    const record: Partial<Record<keyof ImportRow, string>> = {};
    parsed.headers.forEach((header, cellIndex) => {
      const field = HEADER_MAP[header];
      if (!field || field === "skip") return;
      record[field] = cells[cellIndex] ?? "";
    });
    const phone = normalizePhone(record.phone || "");
    const gradRaw = (record.gradYear || "").trim();
    const gradYear = gradRaw ? Number(gradRaw) : null;
    if (!phone) {
      errors.push({ row: index + 2, message: "Phone number could not be read." });
      return;
    }
    if (gradYear != null && !isCurrentStudent(gradYear)) {
      errors.push({ row: index + 2, message: "Graduation year is not a current student." });
      return;
    }
    rows.push({
      fullName: (record.fullName || "").trim(),
      email: (record.email || "").trim(),
      phone,
      campusRaw: (record.campusRaw || "").trim(),
      gradYear,
      instagram: (record.instagram || "").trim(),
      tiktok: (record.tiktok || "").trim(),
      igFollowers: parseFollowers(record.igFollowers || ""),
      ttFollowers: parseFollowers(record.ttFollowers || ""),
      greekOrg: (record.greekOrg || "").trim(),
      clubs: (record.clubs || "").trim(),
    });
  });
  return { rows, errors };
}
