import { EVENT_SPONSORSHIP_RANGE, eventSponsorships, siteConfig } from "@/site.config";

/**
 * Scope data for the "Create a Campaign" builder. Inventory comes from
 * site.config. The builder does not calculate a public price.
 */

/** Parses a dollar string to an integer. Returns 0 when no number is present. */
export function parseUSD(input?: string): number {
  if (!input) return 0;
  const digits = input.replace(/[^\d]/g, "");
  return digits ? parseInt(digits, 10) : 0;
}

export function formatUSD(n: number): string {
  return `$${Math.max(0, Math.round(n)).toLocaleString("en-US")}`;
}

/** Kept at zero so older callers cannot invent an ambassador or placement price. */
export const AMBASSADOR_MONTHLY = 0;
export const PRODUCT_PLACEMENT_PER_CHAPTER = 0;

export type CampaignEvent = {
  id: string;
  group: string;
  name: string;
  minFee: number;
  feeLabel: string;
  blurb: string;
};

function slug(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

/** Flatten the event & trip inventory into a pick list, each with its minimum base fee. */
export const campaignEvents: { group: string; events: CampaignEvent[] }[] = eventSponsorships.groups
  .filter((g) => Array.isArray(g.items) && g.items.length > 0)
  .map((g) => ({
    group: g.title,
    events: g.items.map((item) => {
      return {
        id: `${slug(g.title)}--${slug(item.name)}`,
        group: g.title,
        name: item.name,
        minFee: 0,
        feeLabel: EVENT_SPONSORSHIP_RANGE,
        blurb: item.description ?? "",
      };
    }),
  }));

/** Flat lookup of every event by id (for the review step). */
export const campaignEventById: Record<string, CampaignEvent> = Object.fromEntries(
  campaignEvents.flatMap((g) => g.events).map((e) => [e.id, e]),
);

/** The 20+ school markets, straight from the campus network. */
export const campaignSchools = siteConfig.campuses.map((c) => ({
  school: c.school,
  city: c.city,
  color: c.color,
}));
