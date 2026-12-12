/** Ambassador pipeline records. Server-only data; never import this into a public page bundle with live rows. */

export type ApplicantStatus =
  | "applied"
  | "questionnaire_sent"
  | "questionnaire_done"
  | "approved"
  | "waitlisted";

export type AiRecommendation = "approve" | "waitlist" | "decline";
export type ScoreMode = "model" | "checklist";
export type LeadSource = "seo" | "apply-link" | "import";
export type CampaignStatus = "draft" | "live" | "closed";
export type CampusScope = "all" | "selected";
export type ApplicationStatus = "applied" | "selected" | "not_selected";
export type PayoutStatus = "owed" | "paid";
export type SessionRole = "admin" | "ambassador";

export type Question = { id: string; prompt: string };
export type Answer = { id: string; prompt: string; answer: string };

export type Ambassador = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  campusKey: string;
  campusLabel: string;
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
  source: LeadSource;
  sourceTag: string;
  status: ApplicantStatus;
  aiScore: number | null;
  aiRationale: string;
  aiRecommendation: AiRecommendation | null;
  aiMode: ScoreMode | null;
  questionnaireToken: string;
  questions: Question[];
  answers: Answer[];
  stripeAccountId: string;
  stripeOnboarded: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Campaign = {
  id: string;
  brandName: string;
  brandLogoUrl: string;
  title: string;
  summary: string;
  /** Null until an admin enters a real amount. Never invent one. */
  payCents: number | null;
  dateLabel: string;
  deliverables: string;
  workflow: string;
  applyByLabel: string;
  /** ISO date (YYYY-MM-DD) when the admin set a real deadline. */
  applyBy: string | null;
  /** Null until an admin sets a cap. */
  slots: number | null;
  status: CampaignStatus;
  campusScope: CampusScope;
  campusKeys: string[];
  createdAt: string;
  updatedAt: string;
};

export type CampaignApplication = {
  id: string;
  campaignId: string;
  ambassadorId: string;
  status: ApplicationStatus;
  appliedAt: string;
  decidedAt: string | null;
};

export type Payout = {
  id: string;
  applicationId: string;
  ambassadorId: string;
  campaignId: string;
  amountCents: number;
  status: PayoutStatus;
  /** Set only when Stripe actually created a transfer. */
  stripeTransferId: string;
  /** manual = ledger only. stripe = a transfer was created. */
  method: "manual" | "stripe" | "";
  createdAt: string;
  paidAt: string | null;
};

export type OtpChallenge = {
  phone: string;
  codeHash: string;
  expiresAt: string;
  attempts: number;
};

export type Session = {
  id: string;
  phone: string;
  role: SessionRole;
  ambassadorId: string | null;
  expiresAt: string;
};

export type OutboundMessage = {
  id: string;
  toPhone: string;
  body: string;
  kind: string;
  stubbed: boolean;
  at: string;
  campaignId: string;
};

export type StoreDoc = {
  revision: number;
  seeded: boolean;
  ambassadors: Ambassador[];
  campaigns: Campaign[];
  applications: CampaignApplication[];
  payouts: Payout[];
  otps: OtpChallenge[];
  sessions: Session[];
  messages: OutboundMessage[];
};

export const TO_BE_CONFIRMED = "To be confirmed";

export const APPLICANT_STATUSES: ApplicantStatus[] = [
  "applied",
  "questionnaire_sent",
  "questionnaire_done",
  "approved",
  "waitlisted",
];
