import crypto from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { normalizePhone, safeEqual } from "@/lib/ambassadors/phone";
import { readDoc } from "@/lib/ambassadors/persist";
import type { Session } from "@/lib/ambassadors/types";

export const SESSION_COOKIE = "ch_ambassador_session";

function sessionSecret(): string {
  const configured = process.env.AMBASSADOR_SESSION_SECRET?.trim() || process.env.ADMIN_SESSION_SECRET?.trim();
  if (configured) return configured;
  const blob = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  if (blob) return crypto.createHash("sha256").update(`ambassador-session:${blob}`).digest("hex");
  if (process.env.NODE_ENV !== "production") return "dev-ambassador-session";
  throw new Error("Set AMBASSADOR_SESSION_SECRET.");
}

export function hashOtp(code: string): string {
  return crypto.createHmac("sha256", sessionSecret()).update(code.trim()).digest("hex");
}

export function adminPhones(): Set<string> {
  const phones = new Set<string>();
  for (const part of (process.env.AMBASSADOR_ADMIN_PHONES || "").split(/[,;\s]+/)) {
    const phone = normalizePhone(part);
    if (phone) phones.add(phone);
  }
  return phones;
}

export function adminEmails(): Set<string> {
  const emails = new Set<string>();
  for (const part of (process.env.AMBASSADOR_ADMIN_EMAILS || "").split(/[,;\s]+/)) {
    const email = part.trim().toLowerCase();
    if (email.includes("@")) emails.add(email);
  }
  return emails;
}

export function isAdminIdentity(phone: string, email?: string | null): boolean {
  if (adminPhones().has(phone)) return true;
  if (email && adminEmails().has(email.trim().toLowerCase())) return true;
  return false;
}

export const getSession = cache(async (): Promise<Session | null> => {
  const jar = await cookies();
  const id = jar.get(SESSION_COOKIE)?.value;
  if (!id) return null;
  const doc = await readDoc();
  const session = doc.sessions.find((row) => safeEqual(row.id, id));
  if (!session) return null;
  if (Date.parse(session.expiresAt) < Date.now()) return null;
  return session;
});

export async function setSessionCookie(id: string) {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}
