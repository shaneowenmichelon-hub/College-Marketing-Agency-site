/** Current students: graduation year is this calendar year through six years out. */
export function isCurrentStudent(gradYear: number, nowYear = new Date().getFullYear()): boolean {
  return Number.isInteger(gradYear) && gradYear >= nowYear && gradYear <= nowYear + 6;
}

export function parseFollowers(raw: string): number | null {
  const digits = raw.replace(/[^\d]/g, "");
  if (!digits) return null;
  const n = Number(digits);
  if (!Number.isInteger(n) || n < 0 || n > 50_000_000) return null;
  return n;
}

export function clip(value: string, max: number): string {
  return value.trim().replace(/\s+/g, " ").slice(0, max);
}

export function cleanTag(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

export function firstName(fullName: string): string {
  const part = fullName.trim().split(/\s+/)[0];
  return part || "there";
}
