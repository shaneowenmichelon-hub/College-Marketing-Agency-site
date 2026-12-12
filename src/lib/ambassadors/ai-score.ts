import { generateText, Output, gateway } from "ai";
import { z } from "zod";
import { checklistScore, type ScoreInput, type ScoreResult } from "@/lib/ambassadors/score";

/** Small current gateway model. Confirmed on the AI Gateway model list. */
const SCORING_MODEL = "openai/gpt-5.4-mini";

const schema = z.object({
  score: z.number().int().min(0).max(100),
  rationale: z.string().min(1).max(1200),
  recommendation: z.enum(["approve", "waitlist", "decline"]),
});

export function aiConfigured(): boolean {
  return Boolean(process.env.AI_GATEWAY_API_KEY?.trim() || process.env.VERCEL_OIDC_TOKEN?.trim());
}

function profileForModel(input: ScoreInput) {
  return {
    campus: input.campusLabel,
    gradYear: input.gradYear,
    instagram: input.instagram,
    tiktok: input.tiktok,
    igFollowers: input.igFollowers,
    ttFollowers: input.ttFollowers,
    greekOrg: input.greekOrg,
    clubs: input.clubs,
    why: input.why,
    answers: input.answers.map((answer) => ({ question: answer.prompt, answer: answer.answer })),
  };
}

export async function scoreApplicant(input: ScoreInput): Promise<ScoreResult> {
  const fallback = checklistScore(input);
  if (!aiConfigured()) return fallback;
  try {
    const { output } = await generateText({
      model: gateway(SCORING_MODEL),
      output: Output.object({ schema }),
      abortSignal: AbortSignal.timeout(20_000),
      system:
        "You score campus ambassador applicants for a college marketing agency. A human still approves everyone. Judge only the profile and answers provided. Do not invent followers, memberships, or experience.",
      prompt: `Fit criteria:
- active on Instagram or TikTok
- involved in Greek life
- involved in clubs or campus orgs
- signs of clear communication and reliability

approve = strong on at least three criteria, including communication.
waitlist = mixed, incomplete, or only one strength.
decline = misses most criteria, or the answers are empty or low-effort.

Return a 0-100 score, a 2-4 sentence rationale naming which criteria they meet or miss, and one recommendation.

APPLICANT
${JSON.stringify(profileForModel(input))}`,
    });
    if (!output) return fallback;
    return {
      score: output.score,
      rationale: output.rationale.trim(),
      recommendation: output.recommendation,
      mode: "model",
    };
  } catch (error) {
    console.error("[ambassadors] model score failed", error instanceof Error ? error.message : "unknown");
    return {
      ...fallback,
      rationale: `${fallback.rationale} Scored from the fit checklist because the model was unavailable.`,
    };
  }
}
