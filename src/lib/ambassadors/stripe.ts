import { payoutsEnabled, stripeSecret, stripeTestMode } from "@/lib/ambassadors/env";
import { setStripeAccount, setStripeByAccount } from "@/lib/ambassadors/doc";
import { updateDoc } from "@/lib/ambassadors/persist";
import { safeEqual } from "@/lib/ambassadors/phone";
import type { Ambassador } from "@/lib/ambassadors/types";
import crypto from "node:crypto";

export function stripeConfigured(): boolean {
  return Boolean(stripeSecret());
}

async function stripeForm(path: string, body: URLSearchParams, idempotencyKey?: string): Promise<Record<string, unknown>> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${stripeSecret()}`,
    "Content-Type": "application/x-www-form-urlencoded",
  };
  if (idempotencyKey) headers["Idempotency-Key"] = idempotencyKey;
  const res = await fetch(`https://api.stripe.com/v1/${path}`, { method: "POST", headers, body });
  const json = (await res.json()) as Record<string, unknown>;
  if (!res.ok) {
    const message = typeof json.error === "object" && json.error && "message" in json.error ? String((json.error as { message?: string }).message) : "Stripe request failed.";
    throw new Error(message);
  }
  return json;
}

export async function createOnboardingLink(ambassador: Ambassador, origin: string): Promise<{ url: string } | { stub: true; message: string }> {
  if (!stripeConfigured()) {
    return {
      stub: true,
      message: "Stripe is not configured yet. Payout setup appears here once STRIPE_SECRET_KEY is set.",
    };
  }
  let accountId = ambassador.stripeAccountId;
  if (!accountId) {
    const created = await stripeForm(
      "accounts",
      new URLSearchParams({
        type: "express",
        country: "US",
        email: ambassador.email,
        "capabilities[transfers][requested]": "true",
        business_type: "individual",
      }),
    );
    accountId = String(created.id || "");
    if (!accountId.startsWith("acct_")) throw new Error("Stripe did not return an account id.");
    await updateDoc((doc) => setStripeAccount(doc, ambassador.id, accountId, false));
  }
  const link = await stripeForm(
    "account_links",
    new URLSearchParams({
      account: accountId,
      refresh_url: `${origin}/dashboard/profile?stripe=refresh`,
      return_url: `${origin}/dashboard/profile?stripe=return`,
      type: "account_onboarding",
    }),
  );
  const url = String(link.url || "");
  if (!url.startsWith("https://")) throw new Error("Stripe did not return an onboarding link.");
  return { url };
}

export function payoutTransferAllowed(): { ok: true } | { ok: false; reason: string } {
  if (!payoutsEnabled()) {
    return { ok: false, reason: "Stripe transfers stay off until STRIPE_PAYOUTS_ENABLED=true." };
  }
  if (!stripeConfigured()) return { ok: false, reason: "STRIPE_SECRET_KEY is not set." };
  if (!stripeTestMode()) {
    return { ok: false, reason: "Refusing a live Stripe key. Use a test key, or mark the ledger paid without sending money." };
  }
  return { ok: true };
}

export async function createTransfer(input: {
  payoutId: string;
  amountCents: number;
  destination: string;
  description: string;
}): Promise<string> {
  const gate = payoutTransferAllowed();
  if (!gate.ok) throw new Error(gate.reason);
  if (!input.destination.startsWith("acct_")) throw new Error("This ambassador has not connected a payout account.");
  const transfer = await stripeForm(
    "transfers",
    new URLSearchParams({
      amount: String(input.amountCents),
      currency: "usd",
      destination: input.destination,
      description: input.description.slice(0, 200),
    }),
    `payout_${input.payoutId}`,
  );
  const id = String(transfer.id || "");
  if (!id) throw new Error("Stripe did not return a transfer id.");
  return id;
}

export function verifyStripeSignature(payload: string, header: string | null, secret: string): boolean {
  if (!header || !secret) return false;
  const parts = header.split(",");
  const timestamp = parts.find((part) => part.startsWith("t="))?.slice(2);
  const signatures = parts.filter((part) => part.startsWith("v1=")).map((part) => part.slice(3));
  if (!timestamp || signatures.length === 0) return false;
  const age = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (!Number.isFinite(age) || age > 300) return false;
  const expected = crypto.createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest("hex");
  return signatures.some((signature) => safeEqual(signature, expected));
}

export async function noteStripeAccount(accountId: string, onboarded: boolean) {
  await updateDoc((doc) => setStripeByAccount(doc, accountId, onboarded));
}
