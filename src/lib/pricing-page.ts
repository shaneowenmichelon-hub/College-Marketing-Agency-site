import { BRAND_SUFFIX } from "@/lib/seo";
import { getStat, pricing, siteConfig } from "@/site.config";
import type { ServiceFaq } from "@/lib/service-faqs";

/**
 * Pricing page copy. Every dollar amount is read from `pricing` in site.config.
 * A campaign the table does not cover is described as quoted per campaign.
 * Do not add a discount, a minimum spend, or a stat that is not already published.
 */

export type PricingRow = {
  service: string;
  href: string;
  rate: string;
  includes: string;
};

export function publishedRate(slug: keyof typeof pricing): string {
  const price = pricing[slug];
  return `${price.range} ${price.unit}`.replace(/\s+/g, " ").trim();
}

function eventBounds(): { min: string; max: string } {
  const amounts = pricing.events.range.match(/\$[\d,]+/g);
  if (!amounts || amounts.length < 2) {
    throw new Error("events pricing range must include a minimum and a maximum");
  }
  return { min: amounts[0], max: amounts[1] };
}

export function pricingRows(): PricingRow[] {
  return [
    {
      service: "Brand ambassadors",
      href: "/services/brand-ambassadors",
      rate: publishedRate("brand-ambassadors"),
      includes: pricing["brand-ambassadors"].note,
    },
    {
      service: "Product placement",
      href: "/services/product-placement",
      rate: publishedRate("product-placement"),
      includes: pricing["product-placement"].note,
    },
    {
      service: "Events",
      href: "/services/events",
      rate: publishedRate("events"),
      includes: pricing.events.note,
    },
    {
      service: "Anything not listed",
      href: "/contact",
      rate: "Quoted per campaign",
      includes:
        "Any brief that is not event sponsorship, an ambassador program, or product placement.",
    },
  ];
}

export function pricingFaqs(): ServiceFaq[] {
  const { min, max } = eventBounds();
  const campuses = getStat("campuses");
  return [
    {
      question: "How much does a college marketing campaign cost?",
      answer: `Collegiate Agency prices event sponsorship from ${min} to ${max}. Ambassador programs and product placement are custom quotes based on campuses and scope. Anything else is quoted per campaign.`,
    },
    {
      question: "How much does Collegiate Agency charge for product placement?",
      answer: `Product placement is a custom quote based on campuses and scope. Dedicated media deliverables come with each sorority (chapter). Contact Collegiate Agency.`,
    },
    {
      question: "How much does a Collegiate Agency campus event cost?",
      answer: `Event sponsorship runs from ${min} to ${max}, from single activations to full presenting sponsorships. A package inside that range is a custom quote based on campuses and scope. Contact Collegiate Agency.`,
    },
    {
      question: "How does the Collegiate Agency campaign builder estimate a price?",
      answer: `The campaign builder records campuses, ambassador counts, months, sorority chapters, and events. It does not publish a calculated price. Collegiate Agency replies within one business day with a custom quote (events $1,000 to $150,000).`,
    },
    {
      question: "Does Collegiate Agency publish a discount?",
      answer: `Collegiate Agency does not publish a discount. Event sponsorship runs from ${min} to ${max}. Ambassador programs and product placement are custom quotes based on campuses and scope.`,
    },
    {
      question: "How does a brand get a custom quote from Collegiate Agency?",
      answer: `A brand can build a campaign or contact Collegiate Agency. The published network covers ${campuses} campuses a brand can choose from. Collegiate Agency replies within one business day with a custom quote (events $1,000 to $150,000).`,
    },
  ];
}

/**
 * Document title lead. The shared resolver stops at 60 characters, which would
 * drop the brand from this lead. This page may use 65. Above that, the shorter
 * lead is the one that still renders with the brand suffix.
 */
const PRICING_TITLE_LONG = "Campus Marketing Campaign Cost and Pricing";
const PRICING_TITLE_SHORT = "Campus Marketing Cost and Pricing";
const PRICING_TITLE_LONG_WITH_BRAND = `${PRICING_TITLE_LONG}${BRAND_SUFFIX}`;
const PRICING_TITLE_FITS = PRICING_TITLE_LONG_WITH_BRAND.length <= 65;

export const PRICING_TITLE_LEAD = PRICING_TITLE_FITS ? PRICING_TITLE_LONG : PRICING_TITLE_SHORT;

/** Absolute document title, Open Graph title, and Twitter title. */
export const PRICING_DOCUMENT_TITLE = PRICING_TITLE_FITS
  ? PRICING_TITLE_LONG_WITH_BRAND
  : `${PRICING_TITLE_SHORT}${BRAND_SUFFIX}`;

export const PRICING_H1 = "How we scope campus campaigns.";

export const PRICING_COST_QUESTION = "How much does a campus marketing campaign cost?";

export const PRICING_DESCRIPTION = (() => {
  const { min, max } = eventBounds();
  return `How Collegiate Agency scopes a campus campaign. Event sponsorship runs from ${min} to ${max}. Other work is a custom quote.`;
})();

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/** Quotable answer under the H1. The event range is the only dollar amount. 40–70 words. */
export function pricingCostAnswer(): string {
  const { min, max } = eventBounds();
  const text = `A campus marketing campaign is scoped from the campuses, the crew, and the dates in the brief. Event sponsorship runs from ${min} to ${max}. Ambassador programs and product placement are custom quotes based on campuses and scope. Contact Collegiate Agency. A custom quote follows within one business day.`;
  const words = wordCount(text);
  if (words < 40 || words > 70) {
    throw new Error(`pricing cost answer is ${words} words; expected 40-70`);
  }
  return text;
}

/** Scope note under the cost answer. No calculated dollar total. */
export function pricingCostExample(): string {
  return "Send the campuses, the crew, and the dates. Collegiate Agency replies within one business day with a custom quote. Events run $1,000 to $150,000 and everything else is a custom quote.";
}

export function pricingIntro(): string {
  const { min, max } = eventBounds();
  return `${siteConfig.definition} Collegiate Agency is based in ${siteConfig.contact.location}. Event sponsorship runs from ${min} to ${max}. Ambassador programs and product placement are custom quotes based on campuses and scope.`;
}

const pricingQueryCopy = [PRICING_TITLE_LEAD, PRICING_H1, PRICING_DESCRIPTION].join("\n");
if (/college marketing agency/i.test(pricingQueryCopy)) {
  throw new Error("pricing title, H1, and meta must not target college marketing agency");
}
if (PRICING_DESCRIPTION.length > 160) {
  throw new Error(`pricing description is ${PRICING_DESCRIPTION.length} characters`);
}
if (PRICING_DOCUMENT_TITLE.length > 65) {
  throw new Error(`pricing document title is ${PRICING_DOCUMENT_TITLE.length} characters`);
}
