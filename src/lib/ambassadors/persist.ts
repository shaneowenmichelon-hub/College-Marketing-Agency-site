import crypto from "node:crypto";
import { cache } from "react";
import { list, put } from "@vercel/blob";
import { dbConfigured, sql as neonSql } from "@/lib/crm/db";
import { emptyDoc, seedIfNeeded } from "@/lib/ambassadors/doc";
import type { StoreDoc } from "@/lib/ambassadors/types";

export type StoreDriver = "postgres" | "blob" | "memory";

const memory = globalThis as typeof globalThis & { __caAmbassadorDoc?: StoreDoc };

export function storeDriver(): StoreDriver {
  const forced = process.env.AMBASSADOR_STORE?.trim();
  if (forced === "memory") return "memory";
  if (forced === "postgres") return "postgres";
  if (forced === "blob") return "blob";
  if (dbConfigured()) return "postgres";
  if (process.env.VERCEL && process.env.BLOB_READ_WRITE_TOKEN?.trim()) return "blob";
  return "memory";
}

function blobKey(): string {
  const envName = process.env.VERCEL_ENV || process.env.NODE_ENV || "development";
  return `ambassadors/${envName}/pipeline-store.enc`;
}

function cipherKey(): Buffer {
  const secret =
    process.env.AMBASSADOR_DATA_SECRET?.trim() ||
    process.env.ADMIN_DATA_SECRET?.trim() ||
    process.env.BLOB_READ_WRITE_TOKEN?.trim();
  if (!secret) throw new Error("Set DATABASE_URL or AMBASSADOR_DATA_SECRET before storing ambassador records.");
  return crypto.createHash("sha256").update(`ambassador-store:${secret}`).digest();
}

function encrypt(doc: StoreDoc): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", cipherKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(doc), "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, ciphertext]).toString("base64");
}

function decrypt(payload: string): StoreDoc | null {
  try {
    const raw = Buffer.from(payload, "base64");
    const iv = raw.subarray(0, 12);
    const tag = raw.subarray(12, 28);
    const ciphertext = raw.subarray(28);
    const decipher = crypto.createDecipheriv("aes-256-gcm", cipherKey(), iv);
    decipher.setAuthTag(tag);
    const json = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
    return JSON.parse(json) as StoreDoc;
  } catch (error) {
    console.error("[ambassadors] could not decrypt the store", error instanceof Error ? error.message : "unknown");
    return null;
  }
}

let pgReady: Promise<void> | null = null;

async function ensurePostgres() {
  if (!pgReady) {
    pgReady = (async () => {
      const q = neonSql();
      if (!q) throw new Error("DATABASE_URL is not set.");
      await q`
        create table if not exists ambassador_store (
          id text primary key,
          doc jsonb not null,
          revision integer not null default 0,
          updated_at timestamptz not null default now()
        )
      `;
    })().catch((error) => {
      pgReady = null;
      throw error;
    });
  }
  await pgReady;
}

type Loaded = { doc: StoreDoc; revision: number } | null;

async function loadRaw(): Promise<Loaded> {
  const driver = storeDriver();
  if (driver === "memory") {
    if (!memory.__caAmbassadorDoc) return null;
    return { doc: structuredClone(memory.__caAmbassadorDoc), revision: memory.__caAmbassadorDoc.revision };
  }
  if (driver === "postgres") {
    await ensurePostgres();
    const q = neonSql();
    if (!q) throw new Error("DATABASE_URL is not set.");
    const rows = (await q`select doc, revision from ambassador_store where id = 'main'`) as {
      doc: StoreDoc | string;
      revision: number;
    }[];
    if (!rows.length) return null;
    const doc = typeof rows[0].doc === "string" ? (JSON.parse(rows[0].doc) as StoreDoc) : rows[0].doc;
    doc.revision = rows[0].revision;
    return { doc, revision: rows[0].revision };
  }
  const key = blobKey();
  const page = await list({ prefix: key, limit: 5 });
  const blob = page.blobs.find((item) => item.pathname === key);
  if (!blob) return null;
  const res = await fetch(blob.url, { cache: "no-store" });
  if (!res.ok) throw new Error("Could not read the ambassador store.");
  const doc = decrypt(await res.text());
  if (!doc) throw new Error("Ambassador store could not be decrypted. Check AMBASSADOR_DATA_SECRET.");
  return { doc, revision: doc.revision };
}

/** Returns false when another writer won. Never writes over a failed read. */
async function commit(doc: StoreDoc, expected: number | null): Promise<boolean> {
  const driver = storeDriver();
  if (driver === "memory") {
    const current = memory.__caAmbassadorDoc?.revision ?? null;
    if (expected === null) {
      if (memory.__caAmbassadorDoc) return false;
    } else if (current !== expected) return false;
    memory.__caAmbassadorDoc = doc;
    return true;
  }
  if (driver === "postgres") {
    await ensurePostgres();
    const q = neonSql();
    if (!q) throw new Error("DATABASE_URL is not set.");
    const json = JSON.stringify(doc);
    if (expected === null) {
      const rows = (await q`
        insert into ambassador_store (id, doc, revision)
        values ('main', ${json}::jsonb, ${doc.revision})
        on conflict (id) do nothing
        returning id
      `) as { id: string }[];
      return rows.length > 0;
    }
    const rows = (await q`
      update ambassador_store
      set doc = ${json}::jsonb, revision = ${doc.revision}, updated_at = now()
      where id = 'main' and revision = ${expected}
      returning id
    `) as { id: string }[];
    return rows.length > 0;
  }
  const current = await loadRaw();
  const currentRev = current?.revision ?? null;
  if (expected === null) {
    if (current) return false;
  } else if (currentRev !== expected) return false;
  await put(blobKey(), encrypt(doc), {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "text/plain; charset=utf-8",
    cacheControlMaxAge: 0,
  });
  return true;
}

let tail: Promise<unknown> = Promise.resolve();

function enqueue<T>(fn: () => Promise<T>): Promise<T> {
  const run = tail.then(fn, fn);
  tail = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

async function writeSeed(loaded: Loaded): Promise<StoreDoc> {
  const doc = loaded?.doc ?? emptyDoc();
  if (loaded?.doc.seeded) return doc;
  seedIfNeeded(doc);
  doc.revision = (loaded?.revision ?? 0) + 1;
  const saved = await commit(doc, loaded ? loaded.revision : null);
  if (saved) return doc;
  const again = await loadRaw();
  if (again?.doc.seeded) return again.doc;
  throw new Error("Ambassador store is busy. Try again.");
}

export const readDoc = cache(async (): Promise<StoreDoc> => {
  return enqueue(async () => writeSeed(await loadRaw()));
});

export async function updateDoc<T>(fn: (doc: StoreDoc) => T): Promise<T> {
  return enqueue(async () => {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const loaded = await loadRaw();
      const doc = loaded?.doc ?? emptyDoc();
      seedIfNeeded(doc);
      const expected = loaded ? loaded.revision : null;
      const result = fn(doc);
      doc.revision = (expected ?? 0) + 1;
      const saved = await commit(doc, expected);
      if (saved) return result;
    }
    throw new Error("Ambassador store is busy. Try again.");
  });
}

/** Test hook. Memory driver only. */
export function resetMemoryStore() {
  delete memory.__caAmbassadorDoc;
}
