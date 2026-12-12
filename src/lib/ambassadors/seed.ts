import type { Campaign } from "@/lib/ambassadors/types";
import { TO_BE_CONFIRMED } from "@/lib/ambassadors/types";

/**
 * Seed campaigns. Pay, exact dates, deliverables, and deadlines stay
 * "To be confirmed" unless the brief itself stated a number (the UGC slot count).
 * Drafts are hidden from ambassadors and from every public route.
 */
export function seedCampaigns(now: string): Campaign[] {
  const stamp = { createdAt: now, updatedAt: now };
  return [
    {
      id: "camp_have_blue_tulane",
      brandName: "Have Blue",
      brandLogoUrl: "",
      title: "Product sampling at Tulane",
      summary: "Product sampling on the Tulane campus in January 2027.",
      payCents: null,
      dateLabel: "January 2027 — exact dates to be confirmed",
      deliverables: TO_BE_CONFIRMED,
      workflow: TO_BE_CONFIRMED,
      applyByLabel: TO_BE_CONFIRMED,
      applyBy: null,
      slots: null,
      status: "live",
      campusScope: "selected",
      campusKeys: ["tulane"],
      ...stamp,
    },
    {
      id: "camp_kbeauty_ceo_talks",
      brandName: "K-beauty skincare brand",
      brandLogoUrl: "",
      title: "CEO talks",
      summary: "CEO talks in Austin in mid-February 2027 and at UC Berkeley in April 2027.",
      payCents: null,
      dateLabel: "Austin mid-February 2027 and UC Berkeley April 2027 — exact dates to be confirmed",
      deliverables: TO_BE_CONFIRMED,
      workflow: TO_BE_CONFIRMED,
      applyByLabel: TO_BE_CONFIRMED,
      applyBy: null,
      slots: null,
      status: "draft",
      campusScope: "selected",
      campusKeys: ["ut-austin", "uc-berkeley"],
      ...stamp,
    },
    {
      id: "camp_skincare_ugc",
      brandName: "Skincare brand",
      brandLogoUrl: "",
      title: "UGC",
      summary: "User-generated content with 25 creators in February or March 2027.",
      payCents: null,
      dateLabel: "February or March 2027 — exact dates to be confirmed",
      deliverables: TO_BE_CONFIRMED,
      workflow: TO_BE_CONFIRMED,
      applyByLabel: TO_BE_CONFIRMED,
      applyBy: null,
      slots: 25,
      status: "draft",
      campusScope: "all",
      campusKeys: [],
      ...stamp,
    },
  ];
}
