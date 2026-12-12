import type { AiRecommendation, Answer, ScoreMode } from "@/lib/ambassadors/types";

export type ScoreInput = {
  campusLabel: string;
  gradYear: number;
  instagram: string;
  tiktok: string;
  igFollowers: number | null;
  ttFollowers: number | null;
  greekOrg: string;
  clubs: string;
  why: string;
  answers: Answer[];
};

export type ScoreResult = {
  score: number;
  rationale: string;
  recommendation: AiRecommendation;
  mode: ScoreMode;
};

function words(value: string): number {
  return value.trim().split(/\s+/).filter(Boolean).length;
}

/**
 * Fit checklist used when the AI Gateway is unset or the model call fails.
 * Points are only awarded for signals present on the profile or in the answers.
 */
export function checklistScore(input: ScoreInput): ScoreResult {
  const notes: string[] = [];
  let score = 0;
  const followers = Math.max(input.igFollowers ?? 0, input.ttFollowers ?? 0);
  const handles = [input.instagram, input.tiktok].filter((handle) => handle.trim()).length;

  if (handles > 0 && followers >= 1500) {
    score += 25;
    notes.push("Active on Instagram or TikTok with at least 1,500 followers on one account.");
  } else if (handles > 0) {
    score += 15;
    notes.push("Listed an Instagram or TikTok handle, with a smaller following.");
  } else {
    notes.push("No Instagram or TikTok handle listed.");
  }

  const answerText = input.answers.map((answer) => answer.answer).join(" ");
  const greekSignal = /greek|fraternity|sorority|chapter|\bkappa\b|\bdelta\b|\bsigma\b/i.test(
    `${input.greekOrg} ${answerText}`,
  );
  if (input.greekOrg.trim()) {
    score += 25;
    notes.push(`Greek life: ${input.greekOrg.trim()}.`);
  } else if (greekSignal) {
    score += 15;
    notes.push("Answers mention Greek life, but no organization was listed on the profile.");
  } else {
    notes.push("No Greek organization listed.");
  }

  if (input.clubs.trim().length > 2) {
    score += 25;
    notes.push("Involved in clubs or campus organizations.");
  } else if (/\b(club|org|organization|team|student government|intramural)\b/i.test(answerText)) {
    score += 12;
    notes.push("Answers mention campus involvement, but the clubs field was blank.");
  } else {
    notes.push("Clubs and campus orgs were left blank.");
  }

  const filled = input.answers.filter((answer) => words(answer.answer) >= 12).length;
  const totalWords = words(`${answerText} ${input.why}`);
  if (filled >= 6 && totalWords >= 80) {
    score += 25;
    notes.push("Answers are specific enough to show communication and reliability.");
  } else if (filled >= 3 || totalWords >= 40) {
    score += 12;
    notes.push("Some answers are specific; others are too thin to judge reliability.");
  } else {
    notes.push("Answers are too short to judge communication and reliability.");
  }

  const bounded = Math.max(0, Math.min(100, score));
  const recommendation: AiRecommendation = bounded >= 75 ? "approve" : bounded >= 40 ? "waitlist" : "decline";
  return {
    score: bounded,
    rationale: notes.join(" "),
    recommendation,
    mode: "checklist",
  };
}
