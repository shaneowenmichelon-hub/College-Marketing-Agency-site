import crypto from "node:crypto";
import { campusCatalog, normalizeCampus } from "@/lib/ambassadors/campuses";
import { buildQuestions } from "@/lib/ambassadors/questions";
import { seedCampaigns } from "@/lib/ambassadors/seed";
import type { ScoreResult } from "@/lib/ambassadors/score";
import { clip, cleanTag } from "@/lib/ambassadors/student";
import { safeEqual } from "@/lib/ambassadors/phone";
import {
  TO_BE_CONFIRMED,
  type Ambassador,
  type Answer,
  type ApplicationStatus,
  type Campaign,
  type CampaignApplication,
  type CampaignStatus,
  type LeadSource,
  type Payout,
  type Session,
  type SessionRole,
  type StoreDoc,
} from "@/lib/ambassadors/types";

export class StoreError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StoreError";
  }
}

export function emptyDoc(): StoreDoc {
  return {
    revision: 0,
    seeded: false,
    ambassadors: [],
    campaigns: [],
    applications: [],
    payouts: [],
    otps: [],
    sessions: [],
    messages: [],
  };
}

export function seedIfNeeded(doc: StoreDoc, now = new Date().toISOString()): boolean {
  if (doc.seeded) return false;
  doc.campaigns = seedCampaigns(now);
  doc.seeded = true;
  return true;
}

function nid(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(9).toString("hex")}`;
}

function prune(doc: StoreDoc, nowMs: number) {
  doc.otps = doc.otps.filter((otp) => Date.parse(otp.expiresAt) > nowMs);
  doc.sessions = doc.sessions.filter((session) => Date.parse(session.expiresAt) > nowMs);
  if (doc.messages.length > 200) doc.messages = doc.messages.slice(-200);
}

export type NewApplication = {
  fullName: string;
  email: string;
  phone: string;
  campusRaw: string;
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
  source: Exclude<LeadSource, "import">;
  sourceTag: string;
};

export type SaveApplicationResult =
  | { kind: "already_approved"; ambassador: Ambassador }
  | { kind: "created" | "refreshed"; ambassador: Ambassador };

export function saveApplication(doc: StoreDoc, input: NewApplication, now = new Date().toISOString()): SaveApplicationResult {
  const campus = normalizeCampus(input.campusRaw);
  const existing = doc.ambassadors.find((ambassador) => ambassador.phone === input.phone);
  if (existing?.status === "approved") return { kind: "already_approved", ambassador: existing };

  const token = crypto.randomBytes(24).toString("base64url");
  const questions = buildQuestions(campus.label);
  const shared = {
    fullName: clip(input.fullName, 120),
    email: clip(input.email, 200).toLowerCase(),
    phone: input.phone,
    campusKey: campus.key,
    campusLabel: campus.label,
    campusRaw: clip(input.campusRaw, 120),
    gradYear: input.gradYear,
    instagram: clip(input.instagram.replace(/^@/, ""), 80),
    tiktok: clip(input.tiktok.replace(/^@/, ""), 80),
    igFollowers: input.igFollowers,
    ttFollowers: input.ttFollowers,
    greekOrg: clip(input.greekOrg, 120),
    clubs: clip(input.clubs, 500),
    why: clip(input.why, 2000),
    major: clip(input.major, 120),
    city: clip(input.city, 80),
    state: clip(input.state, 40),
    niche: clip(input.niche, 80),
    source: input.source,
    sourceTag: cleanTag(input.sourceTag),
    status: "questionnaire_sent" as const,
    aiScore: null,
    aiRationale: "",
    aiRecommendation: null,
    aiMode: null,
    questionnaireToken: token,
    questions,
    answers: [],
    updatedAt: now,
  };

  if (existing) {
    Object.assign(existing, shared);
    return { kind: "refreshed", ambassador: existing };
  }

  const ambassador: Ambassador = {
    id: nid("amb"),
    stripeAccountId: "",
    stripeOnboarded: false,
    createdAt: now,
    ...shared,
  };
  doc.ambassadors.push(ambassador);
  return { kind: "created", ambassador };
}

export function findByToken(doc: StoreDoc, token: string): Ambassador | null {
  if (!token) return null;
  return doc.ambassadors.find((ambassador) => ambassador.questionnaireToken === token) ?? null;
}

export function saveAnswers(doc: StoreDoc, token: string, answers: Answer[], now = new Date().toISOString()): Ambassador {
  const ambassador = findByToken(doc, token);
  if (!ambassador) throw new StoreError("This questionnaire link is not valid.");
  if (ambassador.status === "approved") throw new StoreError("You're already approved. Log in to the portal.");
  const byId = new Map(answers.map((answer) => [answer.id, clip(answer.answer, 2000)]));
  const missing = ambassador.questions.filter((question) => (byId.get(question.id) ?? "").length < 2);
  if (missing.length) throw new StoreError("Answer each question before submitting.");
  ambassador.answers = ambassador.questions.map((question) => ({
    id: question.id,
    prompt: question.prompt,
    answer: byId.get(question.id) ?? "",
  }));
  ambassador.status = "questionnaire_done";
  ambassador.updatedAt = now;
  return ambassador;
}

export function saveScore(doc: StoreDoc, id: string, score: ScoreResult, now = new Date().toISOString()): Ambassador {
  const ambassador = doc.ambassadors.find((row) => row.id === id);
  if (!ambassador) throw new StoreError("Applicant not found.");
  ambassador.aiScore = score.score;
  ambassador.aiRationale = clip(score.rationale, 2000);
  ambassador.aiRecommendation = score.recommendation;
  ambassador.aiMode = score.mode;
  ambassador.updatedAt = now;
  return ambassador;
}

export function setApplicantStatus(
  doc: StoreDoc,
  id: string,
  status: "approved" | "waitlisted",
  now = new Date().toISOString(),
): Ambassador {
  const ambassador = doc.ambassadors.find((row) => row.id === id);
  if (!ambassador) throw new StoreError("Applicant not found.");
  ambassador.status = status;
  ambassador.updatedAt = now;
  return ambassador;
}

export type ProfilePatch = {
  campusRaw?: string;
  gradYear?: number;
  instagram?: string;
  tiktok?: string;
  igFollowers?: number | null;
  ttFollowers?: number | null;
  greekOrg?: string;
  clubs?: string;
  email?: string;
  major?: string;
  niche?: string;
};

export function updateProfile(doc: StoreDoc, id: string, patch: ProfilePatch, now = new Date().toISOString()): Ambassador {
  const ambassador = doc.ambassadors.find((row) => row.id === id);
  if (!ambassador) throw new StoreError("Profile not found.");
  if (patch.campusRaw != null) {
    const campus = normalizeCampus(patch.campusRaw);
    ambassador.campusRaw = clip(patch.campusRaw, 120);
    ambassador.campusKey = campus.key;
    ambassador.campusLabel = campus.label;
  }
  if (patch.gradYear != null) ambassador.gradYear = patch.gradYear;
  if (patch.instagram != null) ambassador.instagram = clip(patch.instagram.replace(/^@/, ""), 80);
  if (patch.tiktok != null) ambassador.tiktok = clip(patch.tiktok.replace(/^@/, ""), 80);
  if (patch.igFollowers !== undefined) ambassador.igFollowers = patch.igFollowers;
  if (patch.ttFollowers !== undefined) ambassador.ttFollowers = patch.ttFollowers;
  if (patch.greekOrg != null) ambassador.greekOrg = clip(patch.greekOrg, 120);
  if (patch.clubs != null) ambassador.clubs = clip(patch.clubs, 500);
  if (patch.email != null) ambassador.email = clip(patch.email, 200).toLowerCase();
  if (patch.major != null) ambassador.major = clip(patch.major, 120);
  if (patch.niche != null) ambassador.niche = clip(patch.niche, 80);
  ambassador.updatedAt = now;
  return ambassador;
}

export function campaignOpenTo(campaign: Campaign, campusKey: string): boolean {
  if (campaign.status !== "live") return false;
  if (campaign.campusScope === "all") return true;
  return campaign.campusKeys.includes(campusKey);
}

/** Drafts never leak. Closed campaigns stay visible only to someone who already applied. */
export function campaignsForAmbassador(doc: StoreDoc, ambassadorId: string): { campaign: Campaign; application: CampaignApplication | null }[] {
  const ambassador = doc.ambassadors.find((row) => row.id === ambassadorId);
  if (!ambassador || ambassador.status !== "approved") return [];
  const mine = doc.applications.filter((application) => application.ambassadorId === ambassador.id);
  return doc.campaigns
    .filter((campaign) => {
      if (campaign.status === "draft") return false;
      if (campaignOpenTo(campaign, ambassador.campusKey)) return true;
      return campaign.status === "closed" && mine.some((application) => application.campaignId === campaign.id);
    })
    .map((campaign) => ({
      campaign,
      application: mine.find((application) => application.campaignId === campaign.id) ?? null,
    }));
}

function deadlinePassed(campaign: Campaign, now: Date): boolean {
  if (!campaign.applyBy) return false;
  const end = Date.parse(`${campaign.applyBy}T23:59:59.999Z`);
  return Number.isFinite(end) && now.getTime() > end;
}

function selectedCount(doc: StoreDoc, campaignId: string): number {
  return doc.applications.filter((application) => application.campaignId === campaignId && application.status === "selected").length;
}

export function applyToCampaign(doc: StoreDoc, ambassadorId: string, campaignId: string, now = new Date()): CampaignApplication {
  const ambassador = doc.ambassadors.find((row) => row.id === ambassadorId);
  if (!ambassador || ambassador.status !== "approved") throw new StoreError("Only approved ambassadors can apply.");
  const campaign = doc.campaigns.find((row) => row.id === campaignId);
  if (!campaign || !campaignOpenTo(campaign, ambassador.campusKey)) {
    throw new StoreError("That campaign is not open on your campus.");
  }
  if (deadlinePassed(campaign, now)) throw new StoreError("The apply-by deadline has passed.");
  const existing = doc.applications.find(
    (application) => application.ambassadorId === ambassadorId && application.campaignId === campaignId,
  );
  if (existing) return existing;
  if (campaign.slots != null && selectedCount(doc, campaign.id) >= campaign.slots) {
    throw new StoreError("This campaign is already full.");
  }
  const application: CampaignApplication = {
    id: nid("app"),
    campaignId,
    ambassadorId,
    status: "applied",
    appliedAt: now.toISOString(),
    decidedAt: null,
  };
  doc.applications.push(application);
  return application;
}

export function decideApplication(
  doc: StoreDoc,
  applicationId: string,
  status: Extract<ApplicationStatus, "selected" | "not_selected">,
  now = new Date().toISOString(),
): { application: CampaignApplication; ambassador: Ambassador; campaign: Campaign } {
  const application = doc.applications.find((row) => row.id === applicationId);
  if (!application) throw new StoreError("Application not found.");
  const campaign = doc.campaigns.find((row) => row.id === application.campaignId);
  const ambassador = doc.ambassadors.find((row) => row.id === application.ambassadorId);
  if (!campaign || !ambassador) throw new StoreError("Application not found.");
  if (campaign.status === "draft") throw new StoreError("Publish the campaign before selecting people.");
  if (status === "selected" && application.status !== "selected" && campaign.slots != null) {
    if (selectedCount(doc, campaign.id) >= campaign.slots) throw new StoreError("All slots are filled.");
  }
  application.status = status;
  application.decidedAt = now;
  return { application, ambassador, campaign };
}

export type CampaignInput = {
  id?: string;
  brandName: string;
  brandLogoUrl: string;
  title: string;
  summary: string;
  payCents: number | null;
  dateLabel: string;
  deliverables: string;
  workflow: string;
  applyByLabel: string;
  applyBy: string | null;
  slots: number | null;
  status: CampaignStatus;
  campusScope: "all" | "selected";
  campusKeys: string[];
};

function placeholder(value: string): string {
  const trimmed = value.trim();
  return trimmed || TO_BE_CONFIRMED;
}

export function upsertCampaign(doc: StoreDoc, input: CampaignInput, now = new Date().toISOString()): Campaign {
  const brandName = clip(input.brandName, 120);
  const title = clip(input.title, 160);
  if (!brandName || !title) throw new StoreError("Brand name and title are required.");
  if (input.campusScope === "selected" && input.campusKeys.length === 0) {
    throw new StoreError("Pick at least one campus, or choose all campuses.");
  }
  const logo = safeLogo(input.brandLogoUrl);
  const keys =
    input.campusScope === "all"
      ? []
      : [...new Set(input.campusKeys.map((key) => key.trim()).filter((key) => /^[a-z0-9-]{1,80}$/.test(key)))];
  const existing = input.id ? doc.campaigns.find((campaign) => campaign.id === input.id) : undefined;
  const next: Campaign = {
    id: existing?.id ?? nid("camp"),
    brandName,
    brandLogoUrl: logo,
    title,
    summary: clip(input.summary, 500),
    payCents: input.payCents,
    dateLabel: placeholder(input.dateLabel),
    deliverables: placeholder(input.deliverables),
    workflow: placeholder(input.workflow),
    applyByLabel: placeholder(input.applyByLabel),
    applyBy: input.applyBy,
    slots: input.slots,
    status: input.status,
    campusScope: input.campusScope,
    campusKeys: keys,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
  if (existing) Object.assign(existing, next);
  else doc.campaigns.push(next);
  return existing ?? next;
}

export function safeLogo(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:") return "";
    return url.toString().slice(0, 500);
  } catch {
    return "";
  }
}

export type ImportRow = {
  fullName: string;
  email: string;
  phone: string;
  campusRaw: string;
  gradYear: number | null;
  instagram: string;
  tiktok: string;
  igFollowers: number | null;
  ttFollowers: number | null;
  greekOrg: string;
  clubs: string;
};

export function importAmbassadors(
  doc: StoreDoc,
  rows: ImportRow[],
  now = new Date().toISOString(),
): { imported: number; updated: number; errors: { row: number; message: string }[] } {
  let imported = 0;
  let updated = 0;
  const errors: { row: number; message: string }[] = [];
  rows.forEach((row, index) => {
    const line = index + 2;
    if (!row.fullName || !row.email || !row.phone || !row.campusRaw) {
      errors.push({ row: line, message: "Name, email, phone, and campus are required." });
      return;
    }
    const campus = normalizeCampus(row.campusRaw);
    const existing = doc.ambassadors.find((ambassador) => ambassador.phone === row.phone);
    if (existing) {
      existing.fullName = clip(row.fullName, 120);
      existing.email = clip(row.email, 200).toLowerCase();
      existing.campusKey = campus.key;
      existing.campusLabel = campus.label;
      existing.campusRaw = clip(row.campusRaw, 120);
      if (row.gradYear != null) existing.gradYear = row.gradYear;
      existing.instagram = clip(row.instagram.replace(/^@/, ""), 80);
      existing.tiktok = clip(row.tiktok.replace(/^@/, ""), 80);
      existing.igFollowers = row.igFollowers;
      existing.ttFollowers = row.ttFollowers;
      existing.greekOrg = clip(row.greekOrg, 120);
      existing.clubs = clip(row.clubs, 500);
      existing.status = "approved";
      existing.source = existing.source === "import" ? "import" : existing.source;
      existing.updatedAt = now;
      updated += 1;
      return;
    }
    doc.ambassadors.push({
      id: nid("amb"),
      fullName: clip(row.fullName, 120),
      email: clip(row.email, 200).toLowerCase(),
      phone: row.phone,
      campusKey: campus.key,
      campusLabel: campus.label,
      campusRaw: clip(row.campusRaw, 120),
      gradYear: row.gradYear ?? new Date().getFullYear(),
      instagram: clip(row.instagram.replace(/^@/, ""), 80),
      tiktok: clip(row.tiktok.replace(/^@/, ""), 80),
      igFollowers: row.igFollowers,
      ttFollowers: row.ttFollowers,
      greekOrg: clip(row.greekOrg, 120),
      clubs: clip(row.clubs, 500),
      why: "",
      major: "",
      city: "",
      state: "",
      niche: "",
      source: "import",
      sourceTag: "",
      status: "approved",
      aiScore: null,
      aiRationale: "",
      aiRecommendation: null,
      aiMode: null,
      questionnaireToken: crypto.randomBytes(24).toString("base64url"),
      questions: [],
      answers: [],
      stripeAccountId: "",
      stripeOnboarded: false,
      createdAt: now,
      updatedAt: now,
    });
    imported += 1;
  });
  return { imported, updated, errors };
}

export type CampusCount = { campusKey: string; campusLabel: string; approved: number; pipeline: number };

export function campusCounts(doc: StoreDoc): CampusCount[] {
  const rows = new Map<string, CampusCount>();
  for (const campus of campusCatalog()) {
    rows.set(campus.key, { campusKey: campus.key, campusLabel: campus.label, approved: 0, pipeline: 0 });
  }
  for (const ambassador of doc.ambassadors) {
    const row = rows.get(ambassador.campusKey) ?? {
      campusKey: ambassador.campusKey,
      campusLabel: ambassador.campusLabel,
      approved: 0,
      pipeline: 0,
    };
    if (ambassador.status === "approved") row.approved += 1;
    else row.pipeline += 1;
    rows.set(ambassador.campusKey, row);
  }
  return [...rows.values()].sort((a, b) => b.approved - a.approved || a.campusLabel.localeCompare(b.campusLabel));
}

export type RosterFilters = {
  campus?: string;
  greek?: string;
  minFollowers?: number;
  search?: string;
};

export function filterRoster(doc: StoreDoc, filters: RosterFilters): Ambassador[] {
  const search = (filters.search ?? "").trim().toLowerCase();
  return doc.ambassadors
    .filter((ambassador) => ambassador.status === "approved")
    .filter((ambassador) => !filters.campus || ambassador.campusKey === filters.campus)
    .filter((ambassador) => {
      if (!filters.greek || filters.greek === "any") return true;
      if (filters.greek === "greek") return ambassador.greekOrg.trim().length > 0;
      if (filters.greek === "none") return ambassador.greekOrg.trim().length === 0;
      return ambassador.greekOrg.toLowerCase().includes(filters.greek.toLowerCase());
    })
    .filter((ambassador) => {
      if (!filters.minFollowers) return true;
      return Math.max(ambassador.igFollowers ?? 0, ambassador.ttFollowers ?? 0) >= filters.minFollowers;
    })
    .filter((ambassador) => {
      if (!search) return true;
      const haystack = [ambassador.fullName, ambassador.email, ambassador.instagram, ambassador.tiktok, ambassador.campusLabel, ambassador.greekOrg, ambassador.phone]
        .join(" ")
        .toLowerCase();
      return haystack.includes(search);
    })
    .sort((a, b) => a.campusLabel.localeCompare(b.campusLabel) || a.fullName.localeCompare(b.fullName));
}

export function blastRecipients(doc: StoreDoc, campaignId: string): { campaign: Campaign; ambassadors: Ambassador[] } {
  const campaign = doc.campaigns.find((row) => row.id === campaignId);
  if (!campaign) throw new StoreError("Campaign not found.");
  if (campaign.status !== "live") throw new StoreError("Publish the campaign before texting ambassadors.");
  const ambassadors = doc.ambassadors.filter((ambassador) => {
    if (ambassador.status !== "approved") return false;
    if (campaign.campusScope === "all") return true;
    return campaign.campusKeys.includes(ambassador.campusKey);
  });
  return { campaign, ambassadors };
}

export function issueOtp(doc: StoreDoc, phone: string, codeHash: string, nowMs = Date.now()) {
  prune(doc, nowMs);
  doc.otps = doc.otps.filter((otp) => otp.phone !== phone);
  doc.otps.push({
    phone,
    codeHash,
    expiresAt: new Date(nowMs + 10 * 60 * 1000).toISOString(),
    attempts: 0,
  });
}

export function consumeOtp(doc: StoreDoc, phone: string, codeHash: string, nowMs = Date.now()): { ok: true } | { ok: false; error: string } {
  prune(doc, nowMs);
  const otp = doc.otps.find((row) => row.phone === phone);
  if (!otp) return { ok: false, error: "That code expired. Request a new one." };
  if (otp.attempts >= 5) return { ok: false, error: "Too many tries. Request a new code." };
  if (!safeEqual(otp.codeHash, codeHash)) {
    otp.attempts += 1;
    return { ok: false, error: "That code doesn't match." };
  }
  doc.otps = doc.otps.filter((row) => row.phone !== phone);
  return { ok: true };
}

export function openSession(
  doc: StoreDoc,
  input: { phone: string; role: SessionRole; ambassadorId: string | null },
  nowMs = Date.now(),
): Session {
  prune(doc, nowMs);
  doc.sessions = doc.sessions.filter((session) => session.phone !== input.phone);
  const session: Session = {
    id: crypto.randomBytes(24).toString("base64url"),
    phone: input.phone,
    role: input.role,
    ambassadorId: input.ambassadorId,
    expiresAt: new Date(nowMs + 30 * 24 * 60 * 60 * 1000).toISOString(),
  };
  doc.sessions.push(session);
  return session;
}

export function dropSession(doc: StoreDoc, id: string) {
  doc.sessions = doc.sessions.filter((session) => session.id !== id);
}

export function logMessage(
  doc: StoreDoc,
  message: { toPhone: string; body: string; kind: string; stubbed: boolean; campaignId?: string },
  now = new Date().toISOString(),
) {
  doc.messages.push({
    id: nid("msg"),
    toPhone: message.toPhone,
    body: message.body,
    kind: message.kind,
    stubbed: message.stubbed,
    at: now,
    campaignId: message.campaignId ?? "",
  });
  if (doc.messages.length > 200) doc.messages = doc.messages.slice(-200);
}

export function markOwed(doc: StoreDoc, applicationId: string, now = new Date().toISOString()): Payout {
  const application = doc.applications.find((row) => row.id === applicationId);
  if (!application || application.status !== "selected") throw new StoreError("Select the ambassador before recording pay.");
  const campaign = doc.campaigns.find((row) => row.id === application.campaignId);
  if (!campaign) throw new StoreError("Campaign not found.");
  if (campaign.payCents == null) throw new StoreError("Set the campaign pay amount before recording an amount owed.");
  const existing = doc.payouts.find((payout) => payout.applicationId === applicationId);
  if (existing?.status === "paid") throw new StoreError("This payout is already marked paid.");
  if (existing) {
    existing.amountCents = campaign.payCents;
    existing.status = "owed";
    return existing;
  }
  const payout: Payout = {
    id: nid("pay"),
    applicationId,
    ambassadorId: application.ambassadorId,
    campaignId: campaign.id,
    amountCents: campaign.payCents,
    status: "owed",
    stripeTransferId: "",
    method: "",
    createdAt: now,
    paidAt: null,
  };
  doc.payouts.push(payout);
  return payout;
}

export function markPaid(
  doc: StoreDoc,
  payoutId: string,
  method: "manual" | "stripe",
  stripeTransferId = "",
  now = new Date().toISOString(),
): Payout {
  const payout = doc.payouts.find((row) => row.id === payoutId);
  if (!payout) throw new StoreError("Payout not found.");
  if (payout.status === "paid") return payout;
  payout.status = "paid";
  payout.method = method;
  payout.stripeTransferId = stripeTransferId;
  payout.paidAt = now;
  return payout;
}

export function setStripeAccount(doc: StoreDoc, ambassadorId: string, accountId: string, onboarded: boolean) {
  const ambassador = doc.ambassadors.find((row) => row.id === ambassadorId);
  if (!ambassador) return;
  ambassador.stripeAccountId = accountId;
  ambassador.stripeOnboarded = onboarded;
  ambassador.updatedAt = new Date().toISOString();
}

export function setStripeByAccount(doc: StoreDoc, accountId: string, onboarded: boolean) {
  const ambassador = doc.ambassadors.find((row) => row.stripeAccountId === accountId);
  if (!ambassador) return;
  ambassador.stripeOnboarded = onboarded;
  ambassador.updatedAt = new Date().toISOString();
}

export function followerCount(ambassador: Pick<Ambassador, "igFollowers" | "ttFollowers">): number {
  return Math.max(ambassador.igFollowers ?? 0, ambassador.ttFollowers ?? 0);
}
