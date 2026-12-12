import { stubSecretsVisible } from "@/lib/ambassadors/env";
import { logMessage } from "@/lib/ambassadors/doc";
import { updateDoc } from "@/lib/ambassadors/persist";

function accountSid(): string {
  return process.env.TWILIO_ACCOUNT_SID?.trim() || "";
}

function authToken(): string {
  return process.env.TWILIO_AUTH_TOKEN?.trim() || "";
}

export function twilioVerifyConfigured(): boolean {
  return Boolean(accountSid() && authToken() && process.env.TWILIO_VERIFY_SERVICE_SID?.trim());
}

export function twilioMessagingConfigured(): boolean {
  return Boolean(accountSid() && authToken() && process.env.TWILIO_MESSAGING_NUMBER?.trim());
}

function basicAuth(): string {
  return `Basic ${Buffer.from(`${accountSid()}:${authToken()}`).toString("base64")}`;
}

export async function startTwilioVerify(phone: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const service = process.env.TWILIO_VERIFY_SERVICE_SID?.trim();
  const res = await fetch(`https://verify.twilio.com/v2/Services/${service}/Verifications`, {
    method: "POST",
    headers: { Authorization: basicAuth(), "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ To: phone, Channel: "sms" }),
  });
  if (!res.ok) {
    const detail = await res.text();
    console.error("[twilio] verify start failed", res.status, detail.slice(0, 300));
    return { ok: false, error: "Could not send a text right now. Try again in a minute." };
  }
  return { ok: true };
}

export async function checkTwilioVerify(phone: string, code: string): Promise<boolean> {
  const service = process.env.TWILIO_VERIFY_SERVICE_SID?.trim();
  const res = await fetch(`https://verify.twilio.com/v2/Services/${service}/VerificationCheck`, {
    method: "POST",
    headers: { Authorization: basicAuth(), "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ To: phone, Code: code }),
  });
  if (!res.ok) return false;
  const json = (await res.json()) as { status?: string };
  return json.status === "approved";
}

export async function sendText(
  toPhone: string,
  body: string,
  kind: string,
  campaignId = "",
): Promise<{ stubbed: boolean }> {
  if (!twilioMessagingConfigured()) {
    console.log(`[sms-stub] to ${toPhone} (${kind}): ${body}`);
    await updateDoc((doc) => logMessage(doc, { toPhone, body, kind, stubbed: true, campaignId }));
    return { stubbed: true };
  }
  const from = process.env.TWILIO_MESSAGING_NUMBER?.trim() || "";
  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid()}/Messages.json`, {
    method: "POST",
    headers: { Authorization: basicAuth(), "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ To: toPhone, From: from, Body: body }),
  });
  if (!res.ok) {
    const detail = await res.text();
    console.error("[twilio] message failed", res.status, detail.slice(0, 300));
    throw new Error("The text could not be sent.");
  }
  await updateDoc((doc) => logMessage(doc, { toPhone, body, kind, stubbed: false, campaignId }));
  return { stubbed: false };
}

export function devCodeVisible(): boolean {
  return !twilioVerifyConfigured() && stubSecretsVisible();
}
