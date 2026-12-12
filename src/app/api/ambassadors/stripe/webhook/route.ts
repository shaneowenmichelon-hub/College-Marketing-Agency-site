import { NextResponse } from "next/server";
import { noteStripeAccount, verifyStripeSignature } from "@/lib/ambassadors/stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!secret) return NextResponse.json({ ok: false, error: "Stripe webhook is not configured." }, { status: 503 });
  const payload = await request.text();
  const signature = request.headers.get("stripe-signature");
  if (!verifyStripeSignature(payload, signature, secret)) {
    return NextResponse.json({ ok: false, error: "Invalid signature." }, { status: 400 });
  }
  let event: {
    type?: string;
    data?: { object?: { id?: string; details_submitted?: boolean; payouts_enabled?: boolean } };
  };
  try {
    event = JSON.parse(payload) as typeof event;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid payload." }, { status: 400 });
  }
  if (event.type === "account.updated") {
    const account = event.data?.object;
    if (account?.id) {
      await noteStripeAccount(account.id, Boolean(account.details_submitted || account.payouts_enabled));
    }
  }
  return NextResponse.json({ ok: true });
}
