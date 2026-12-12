import type { Question } from "@/lib/ambassadors/types";

/** Eight short written questions. Campus name is baked in so the link stays stable. */
export function buildQuestions(campusLabel: string): Question[] {
  const campus = campusLabel || "your campus";
  return [
    {
      id: "orgs",
      prompt: `Which clubs, teams, or campus orgs are you active in at ${campus} this year, and what's your role?`,
    },
    {
      id: "greek",
      prompt: "Are you in a Greek organization? If yes, which chapter, and how involved are you in a typical week?",
    },
    {
      id: "social",
      prompt: "How often do you post on Instagram or TikTok, and what do you usually post?",
    },
    {
      id: "reliability",
      prompt: "Tell us about a time you showed up for a commitment when it was inconvenient. What did you do?",
    },
    {
      id: "activation",
      prompt: `A brand wants product samples handed out at a busy spot at ${campus} next Thursday from 11 to 2. How would you run that shift?`,
    },
    {
      id: "comms",
      prompt: "When a plan changes the morning of an event, how quickly do you usually see a text and reply?",
    },
    {
      id: "crew",
      prompt: "Who on your campus would you ask to help staff a brand activation, and why them?",
    },
    {
      id: "fit",
      prompt: "What does a good campus ambassador do that a random student would not?",
    },
  ];
}
