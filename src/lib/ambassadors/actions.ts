"use server";

import crypto from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isEduEmail } from "@/lib/utils";
import {
  applyToCampaign,
  blastRecipients,
  consumeOtp,
  decideApplication,
  dropSession,
  importAmbassadors,
  issueOtp,
  markOwed,
  markPaid,
  openSession,
  saveAnswers,
  saveApplication,
  saveScore,
  setApplicantStatus,
  StoreError,
  updateProfile,
  upsertCampaign,
  type CampaignInput,
} from "@/lib/ambassadors/doc";
import { csvToImportRows } from "@/lib/ambassadors/csv";
import { appUrl, campaignUrl, loginUrl, questionnaireUrl } from "@/lib/ambassadors/env";
import { blastSms, passedSms, questionnaireSms, selectedSms, waitlistSms, welcomeSms } from "@/lib/ambassadors/messages";
import { normalizePhone } from "@/lib/ambassadors/phone";
import { isCurrentStudent, parseFollowers } from "@/lib/ambassadors/student";
import { readDoc, updateDoc } from "@/lib/ambassadors/persist";
import { clearSessionCookie, getSession, hashOtp, isAdminIdentity, setSessionCookie } from "@/lib/ambassadors/auth";
import { checkTwilioVerify, devCodeVisible, sendText, startTwilioVerify, twilioVerifyConfigured } from "@/lib/ambassadors/sms";
import { scoreApplicant } from "@/lib/ambassadors/ai-score";
import { createOnboardingLink, createTransfer, payoutTransferAllowed } from "@/lib/ambassadors/stripe";
import { rateLimit, sweep } from "@/lib/rate-limit";
import type { CampaignStatus } from "@/lib/ambassadors/types";

async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

function tooMany(key: string, limit: number, windowMs: number): boolean {
  sweep();
  return !rateLimit(key, { limit, windowMs }).ok;
}

function notice(path: string, message: string): never {
  const join = path.includes("?") ? "&" : "?";
  redirect(`${path}${join}notice=${encodeURIComponent(message)}`);
}

function failure(path: string, message: string): never {
  const join = path.includes("?") ? "&" : "?";
  redirect(`${path}${join}error=${encodeURIComponent(message)}`);
}

function messageOf(error: unknown, fallback: string): string {
  return error instanceof StoreError ? error.message : fallback;
}

async function requireAdmin() {
  const session = await getSession();
  if (!session || session.role !== "admin") redirect("/dashboard/login?next=/dashboard/admin");
  return session;
}

export async function requestLoginCode(phoneRaw: string): Promise<{ ok: boolean; error?: string; devCode?: string }> {
  const ip = await clientIp();
  const phone = normalizePhone(phoneRaw);
  if (!phone) return { ok: false, error: "Enter a mobile number with area code." };
  if (tooMany(`otp-ip:${ip}`, 10, 15 * 60 * 1000) || tooMany(`otp:${phone}`, 5, 15 * 60 * 1000)) {
    return { ok: false, error: "Too many codes. Wait a few minutes and try again." };
  }
  if (twilioVerifyConfigured()) {
    const started = await startTwilioVerify(phone);
    if (!started.ok) return { ok: false, error: started.error };
    return { ok: true };
  }
  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
  console.log(`[sms-stub] OTP for ${phone}: ${code}`);
  await updateDoc((doc) => issueOtp(doc, phone, hashOtp(code)));
  return { ok: true, devCode: devCodeVisible() ? code : undefined };
}

export async function verifyLoginCode(
  phoneRaw: string,
  code: string,
): Promise<{ ok: true; href: string } | { ok: false; error: string }> {
  const phone = normalizePhone(phoneRaw);
  if (!phone) return { ok: false, error: "Enter a mobile number with area code." };
  if (tooMany(`otp-check:${phone}`, 8, 15 * 60 * 1000)) {
    return { ok: false, error: "Too many tries. Request a new code." };
  }
  const clean = code.replace(/\D/g, "");
  if (clean.length < 4 || clean.length > 10) return { ok: false, error: "Enter the code from the text." };

  if (twilioVerifyConfigured()) {
    const approved = await checkTwilioVerify(phone, clean);
    if (!approved) return { ok: false, error: "That code doesn't match." };
  }

  const result = await updateDoc((doc) => {
    if (!twilioVerifyConfigured()) {
      const consumed = consumeOtp(doc, phone, hashOtp(clean));
      if (!consumed.ok) return consumed;
    }
    const ambassador = doc.ambassadors.find((row) => row.phone === phone) ?? null;
    const role = isAdminIdentity(phone, ambassador?.email) ? ("admin" as const) : ("ambassador" as const);
    const session = openSession(doc, { phone, role, ambassadorId: ambassador?.id ?? null });
    return { ok: true as const, session };
  });
  if (!result.ok) return result;
  await setSessionCookie(result.session.id);
  revalidatePath("/dashboard");
  return { ok: true, href: result.session.role === "admin" ? "/dashboard/admin" : "/dashboard" };
}

export async function logout() {
  const session = await getSession();
  if (session) await updateDoc((doc) => dropSession(doc, session.id));
  await clearSessionCookie();
  redirect("/dashboard/login");
}

export async function submitQuestionnaire(token: string, formData: FormData) {
  const ip = await clientIp();
  if (tooMany(`q:${token}`, 6, 60 * 60 * 1000) || tooMany(`q-ip:${ip}`, 20, 60 * 60 * 1000)) {
    failure(`/dashboard/questionnaire/${token}`, "Too many tries. Wait and submit once.");
  }
  const answers = [...formData.entries()]
    .filter(([key]) => key.startsWith("q_"))
    .map(([key, value]) => ({ id: key.slice(2), prompt: "", answer: String(value) }));
  let ambassadorId = "";
  try {
    const saved = await updateDoc((doc) => saveAnswers(doc, token, answers.map((answer) => {
      const question = doc.ambassadors.find((row) => row.questionnaireToken === token)?.questions.find((item) => item.id === answer.id);
      return { id: answer.id, prompt: question?.prompt ?? "", answer: answer.answer };
    })));
    ambassadorId = saved.id;
    const score = await scoreApplicant({
      campusLabel: saved.campusLabel,
      gradYear: saved.gradYear,
      instagram: saved.instagram,
      tiktok: saved.tiktok,
      igFollowers: saved.igFollowers,
      ttFollowers: saved.ttFollowers,
      greekOrg: saved.greekOrg,
      clubs: saved.clubs,
      why: saved.why,
      answers: saved.answers,
    });
    await updateDoc((doc) => saveScore(doc, ambassadorId, score));
  } catch (error) {
    failure(`/dashboard/questionnaire/${token}`, messageOf(error, "Could not save your answers."));
  }
  revalidatePath("/dashboard/admin");
  redirect(`/dashboard/questionnaire/${token}?done=1`);
}

export async function applyForCampaign(campaignId: string) {
  const session = await getSession();
  if (!session?.ambassadorId) redirect("/dashboard/login");
  if (tooMany(`apply:${session.ambassadorId}`, 30, 60 * 60 * 1000)) {
    failure("/dashboard", "Too many applications. Try again later.");
  }
  try {
    await updateDoc((doc) => applyToCampaign(doc, session.ambassadorId as string, campaignId));
  } catch (error) {
    failure("/dashboard", messageOf(error, "Could not apply."));
  }
  revalidatePath("/dashboard");
  notice("/dashboard", "Application sent.");
}

export async function saveProfile(formData: FormData) {
  const session = await getSession();
  if (!session?.ambassadorId) redirect("/dashboard/login");
  const email = String(formData.get("email") ?? "").trim();
  const gradYear = Number(formData.get("gradYear"));
  if (!isEduEmail(email)) failure("/dashboard/profile", "Use your .edu email.");
  if (!isCurrentStudent(gradYear)) failure("/dashboard/profile", "Current college students only.");
  try {
    await updateDoc((doc) =>
      updateProfile(doc, session.ambassadorId as string, {
        email,
        campusRaw: String(formData.get("campus") ?? ""),
        gradYear,
        instagram: String(formData.get("instagram") ?? ""),
        tiktok: String(formData.get("tiktok") ?? ""),
        igFollowers: parseFollowers(String(formData.get("igFollowers") ?? "")),
        ttFollowers: parseFollowers(String(formData.get("ttFollowers") ?? "")),
        greekOrg: String(formData.get("greekOrg") ?? ""),
        clubs: String(formData.get("clubs") ?? ""),
        major: String(formData.get("major") ?? ""),
        niche: String(formData.get("niche") ?? ""),
      }),
    );
  } catch (error) {
    failure("/dashboard/profile", messageOf(error, "Could not save your profile."));
  }
  revalidatePath("/dashboard");
  notice("/dashboard/profile", "Profile saved.");
}

export async function decideApplicant(id: string, status: "approved" | "waitlisted") {
  await requireAdmin();
  let changed = false;
  let phone = "";
  try {
    const result = await updateDoc((doc) => {
      const current = doc.ambassadors.find((row) => row.id === id);
      if (!current) throw new StoreError("Applicant not found.");
      if (current.status === status) return { ambassador: current, changed: false };
      return { ambassador: setApplicantStatus(doc, id, status), changed: true };
    });
    changed = result.changed;
    phone = result.ambassador.phone;
  } catch (error) {
    failure("/dashboard/admin", messageOf(error, "Could not update the applicant."));
  }
  if (changed) {
    const body = status === "approved" ? welcomeSms(loginUrl()) : waitlistSms();
    await sendText(phone, body, status === "approved" ? "welcome" : "waitlist");
  }
  revalidatePath("/dashboard/admin");
  notice("/dashboard/admin", status === "approved" ? "Approved and texted." : "Moved to the waitlist and texted.");
}

export async function saveCampaign(formData: FormData) {
  await requireAdmin();
  const rawId = formData.get("id");
  const id = typeof rawId === "string" ? rawId.trim() : "";
  const back = id ? `/dashboard/admin/campaigns/${id}` : "/dashboard/admin/campaigns";
  try {
    const input = campaignInput(formData);
    const saved = await updateDoc((doc) => upsertCampaign(doc, input));
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/admin/campaigns");
    notice(`/dashboard/admin/campaigns/${saved.id}`, "Campaign saved.");
  } catch (error) {
    failure(back, messageOf(error, "Could not save the campaign."));
  }
}

function campaignInput(formData: FormData): CampaignInput {
  const status = String(formData.get("status") ?? "draft");
  if (status !== "draft" && status !== "live" && status !== "closed") throw new StoreError("Pick a status.");
  const scope = String(formData.get("campusScope") ?? "selected");
  if (scope !== "all" && scope !== "selected") throw new StoreError("Pick who can see this campaign.");
  const applyByRaw = String(formData.get("applyBy") ?? "").trim();
  if (applyByRaw && !/^\d{4}-\d{2}-\d{2}$/.test(applyByRaw)) throw new StoreError("Apply-by date must be a real date or blank.");
  const slotsRaw = String(formData.get("slots") ?? "").trim();
  let slots: number | null = null;
  if (slotsRaw) {
    const n = Number(slotsRaw);
    if (!Number.isInteger(n) || n < 1 || n > 10000) throw new StoreError("Slots must be a whole number, or blank.");
    slots = n;
  }
  const rawId = formData.get("id");
  return {
    id: typeof rawId === "string" && rawId.trim() ? rawId.trim() : undefined,
    brandName: String(formData.get("brandName") ?? ""),
    brandLogoUrl: String(formData.get("brandLogoUrl") ?? ""),
    title: String(formData.get("title") ?? ""),
    summary: String(formData.get("summary") ?? ""),
    payCents: dollarsToCents(String(formData.get("payDollars") ?? "")),
    dateLabel: String(formData.get("dateLabel") ?? ""),
    deliverables: String(formData.get("deliverables") ?? ""),
    workflow: String(formData.get("workflow") ?? ""),
    applyByLabel: String(formData.get("applyByLabel") ?? ""),
    applyBy: applyByRaw || null,
    slots,
    status: status as CampaignStatus,
    campusScope: scope,
    campusKeys: formData.getAll("campusKeys").map(String),
  };
}

function dollarsToCents(raw: string): number | null {
  const trimmed = raw.trim().replace(/[$,]/g, "");
  if (!trimmed) return null;
  const amount = Number(trimmed);
  if (!Number.isFinite(amount) || amount < 0 || amount > 100_000) {
    throw new StoreError("Enter pay in dollars, or leave it blank until you know it.");
  }
  return Math.round(amount * 100);
}

export async function decideCampaignApplicant(applicationId: string, campaignId: string, status: "selected" | "not_selected") {
  await requireAdmin();
  const back = `/dashboard/admin/campaigns/${campaignId}`;
  try {
    const result = await updateDoc((doc) => decideApplication(doc, applicationId, status));
    const url = campaignUrl(result.campaign.id);
    const body =
      status === "selected"
        ? selectedSms(result.campaign.brandName, result.campaign.title, url)
        : passedSms(result.campaign.brandName, result.campaign.title);
    await sendText(result.ambassador.phone, body, status, result.campaign.id);
  } catch (error) {
    failure(back, messageOf(error, "Could not update that applicant."));
  }
  revalidatePath(back);
  notice(back, status === "selected" ? "Selected and texted." : "Marked not selected and texted.");
}

export async function blastCampaign(campaignId: string) {
  await requireAdmin();
  if (tooMany(`blast:${campaignId}`, 3, 10 * 60 * 1000)) {
    failure(`/dashboard/admin/campaigns/${campaignId}`, "A text blast already went out recently.");
  }
  const back = `/dashboard/admin/campaigns/${campaignId}`;
  let recipients: { phone: string }[] = [];
  let body = "";
  try {
    const result = await updateDoc((doc) => blastRecipients(doc, campaignId));
    body = blastSms(result.campaign, campaignUrl(result.campaign.id));
    recipients = result.ambassadors;
  } catch (error) {
    failure(back, messageOf(error, "Could not text this campaign."));
  }
  let sent = 0;
  for (let i = 0; i < recipients.length; i += 8) {
    const slice = recipients.slice(i, i + 8);
    await Promise.all(slice.map((recipient) => sendText(recipient.phone, body, "blast", campaignId)));
    sent += slice.length;
  }
  notice(back, `Texted ${sent} approved ambassador${sent === 1 ? "" : "s"}.`);
}

export async function importAmbassadorCsv(formData: FormData) {
  await requireAdmin();
  if (tooMany("import", 10, 60 * 60 * 1000)) failure("/dashboard/admin/import", "Too many imports. Try again later.");
  const file = formData.get("file");
  let text = String(formData.get("csv") ?? "");
  if (file instanceof File && file.size > 0) {
    if (file.size > 1_500_000) failure("/dashboard/admin/import", "CSV is too large.");
    text = await file.text();
  }
  const parsed = csvToImportRows(text);
  if (!parsed.rows.length && parsed.errors.length) {
    failure("/dashboard/admin/import", parsed.errors[0].message);
  }
  const result = await updateDoc((doc) => importAmbassadors(doc, parsed.rows));
  revalidatePath("/dashboard/admin/roster");
  const summary = `Added ${result.imported}, updated ${result.updated}, skipped ${result.errors.length + parsed.errors.length}.`;
  notice("/dashboard/admin/import", summary);
}

export async function recordWorkComplete(applicationId: string, campaignId: string) {
  await requireAdmin();
  const back = `/dashboard/admin/campaigns/${campaignId}`;
  try {
    await updateDoc((doc) => markOwed(doc, applicationId));
  } catch (error) {
    failure(back, messageOf(error, "Could not record the amount owed."));
  }
  notice(back, "Marked owed.");
}

export async function markPayoutPaid(payoutId: string, campaignId: string) {
  await requireAdmin();
  const back = `/dashboard/admin/campaigns/${campaignId}`;
  try {
    await updateDoc((doc) => markPaid(doc, payoutId, "manual"));
  } catch (error) {
    failure(back, messageOf(error, "Could not update the ledger."));
  }
  notice(back, "Marked paid in the ledger. No Stripe transfer was sent.");
}

export async function sendStripePayout(payoutId: string, campaignId: string) {
  await requireAdmin();
  const back = `/dashboard/admin/campaigns/${campaignId}`;
  const gate = payoutTransferAllowed();
  if (!gate.ok) failure(back, gate.reason);
  const doc = await readDoc();
  const payout = doc.payouts.find((row) => row.id === payoutId);
  const ambassador = payout ? doc.ambassadors.find((row) => row.id === payout.ambassadorId) : undefined;
  const campaign = payout ? doc.campaigns.find((row) => row.id === payout.campaignId) : undefined;
  if (!payout || payout.status === "paid" || !ambassador || !campaign) failure(back, "Nothing to pay.");
  if (!ambassador.stripeAccountId) failure(back, "This ambassador has not connected a payout account.");
  try {
    const transferId = await createTransfer({
      payoutId: payout.id,
      amountCents: payout.amountCents,
      destination: ambassador.stripeAccountId,
      description: `${campaign.brandName}: ${campaign.title}`,
    });
    await updateDoc((current) => markPaid(current, payoutId, "stripe", transferId));
  } catch (error) {
    failure(back, error instanceof Error ? error.message : "Stripe did not pay out.");
  }
  notice(back, "Stripe test transfer sent and the ledger marked paid.");
}

export async function startPayoutOnboarding() {
  const session = await getSession();
  if (!session?.ambassadorId) redirect("/dashboard/login");
  const doc = await readDoc();
  const ambassador = doc.ambassadors.find((row) => row.id === session.ambassadorId);
  if (!ambassador || ambassador.status !== "approved") redirect("/dashboard");
  try {
    const link = await createOnboardingLink(ambassador, appUrl());
    if ("stub" in link) failure("/dashboard/profile", link.message);
    redirect(link.url);
  } catch (error) {
    failure("/dashboard/profile", error instanceof Error ? error.message : "Could not start payout setup.");
  }
}

export async function recordPublicApplication(input: {
  fullName: string;
  email: string;
  phone: string;
  school: string;
  gradYear: number;
  instagram: string;
  tiktok: string;
  igFollowers: number | null;
  ttFollowers: number | null;
  greekOrg: string;
  clubs: string;
  why: string;
  major: string;
  city: string;
  state: string;
  niche: string;
  source: "seo" | "apply-link";
  sourceTag: string;
}): Promise<
  | { ok: true; kind: "already_approved" }
  | { ok: true; kind: "created" | "refreshed"; questionnaireUrl: string; smsStubbed: boolean }
  | { ok: false; error: string }
> {
  try {
    const saved = await updateDoc((doc) => saveApplication(doc, { ...input, campusRaw: input.school }));
    if (saved.kind === "already_approved") return { ok: true, kind: "already_approved" };
    const url = questionnaireUrl(saved.ambassador.questionnaireToken);
    let smsStubbed = true;
    try {
      const sms = await sendText(saved.ambassador.phone, questionnaireSms(saved.ambassador.fullName, url), "questionnaire");
      smsStubbed = sms.stubbed;
    } catch (error) {
      console.error("[ambassadors] questionnaire text failed", error instanceof Error ? error.message : "unknown");
    }
    return { ok: true, kind: saved.kind, questionnaireUrl: url, smsStubbed };
  } catch (error) {
    console.error("[ambassadors] save failed", error instanceof Error ? error.message : "unknown");
    return { ok: false, error: "saved-later" };
  }
}
