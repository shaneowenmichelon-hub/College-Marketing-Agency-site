import type { CampusMarket } from "@/lib/campus-markets";

/**
 * Buyer-scope copy and owner-guide links for published campus marketing
 * city pages. Copy stays free of digits, prices, and unpublished claims.
 */

export type CityBuyerGuideLink = {
  href: string;
  anchor: string;
  note: string;
};

export type CityBuyerGuides = {
  heading: string;
  answer: string;
  linksHeading: string;
  links: CityBuyerGuideLink[];
};

const SHARED_LINKS: CityBuyerGuideLink[] = [
  {
    href: "/services/brand-ambassadors",
    anchor: "campus brand ambassador programs",
    note: "Managed campus staffing, field execution, and reporting for brands.",
  },
  {
    href: "/insights/college-brand-ambassador-program",
    anchor: "ambassador programs for college students",
    note: "How brands structure semester-long student ambassador programs.",
  },
  {
    href: "/insights/college-marketing-strategy",
    anchor: "college marketing strategies",
    note: "Planning channel mix, campus selection, and campaign pacing.",
  },
  {
    href: "/insights/college-marketing-campaigns",
    anchor: "college advertising campaign management",
    note: "Briefing, execution checklists, and launch coordination.",
  },
  {
    href: "/insights/campus-brand-activation-agency",
    anchor: "campus brand activation planning",
    note: "Pop-ups, on-campus events, and product sampling logistics.",
  },
  {
    href: "/insights/campus-recruiting-marketing",
    anchor: "college recruitment advertising",
    note: "Employer and brand recruiting campaigns reaching college students.",
  },
  {
    href: "/insights/campus-product-launch",
    anchor: "campus brand rollout",
    note: "Sequencing product launches across multiple college markets.",
  },
  {
    href: "/pricing",
    anchor: "custom campaign pricing and quote scope",
    note: "How campaign quotes are scoped after reviewing your brief.",
  },
];

const SPORTS_LINK: CityBuyerGuideLink = {
  href: "/insights/college-sports-marketing-agency",
  anchor: "college sports event marketing",
  note: "Gameday activations and brand moments around campus sports.",
};

const GREEK_LINK: CityBuyerGuideLink = {
  href: "/insights/greek-life-marketing-agency",
  anchor: "sorority PR and Greek life programs",
  note: "Brand partnerships across fraternity and sorority communities.",
};

const EVENT_LINK: CityBuyerGuideLink = {
  href: "/insights/college-event-marketing-agency",
  anchor: "college event marketing agency",
  note: "Event production and live brand activations near campus.",
};

const CITY_LINKS: Record<string, CityBuyerGuideLink[]> = {
  "new-orleans": [SPORTS_LINK, GREEK_LINK],
  syracuse: [EVENT_LINK, SPORTS_LINK],
  "oxford-ole-miss": [GREEK_LINK, SPORTS_LINK],
  austin: [EVENT_LINK],
  dallas: [EVENT_LINK],
};

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function sentenceCount(text: string): number {
  return text
    .trim()
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean).length;
}

export function cityBuyerGuides(market: CampusMarket): CityBuyerGuides {
  const heading = "How brands run campus marketing in " + market.city;
  const answer = `Collegiate Agency runs campus marketing in ${market.city} for consumer brands reaching college students, not university admissions or enrollment. Campaigns are planned around each brief and quoted after scope review rather than published flat rates.`;
  const linksHeading = "Campaign guides for " + market.city + " buyers";
  const extra = CITY_LINKS[market.slug] ?? [];
  const links = [...SHARED_LINKS, ...extra];

  if (sentenceCount(answer) !== 2) {
    throw new Error(`${market.slug} buyer answer must be two sentences`);
  }
  if (wordCount(answer) > 40) {
    throw new Error(`${market.slug} buyer answer is ${wordCount(answer)} words`);
  }
  if (/\d|\$/.test(answer) || /\d|\$/.test(heading) || /\d|\$/.test(linksHeading)) {
    throw new Error(`${market.slug} buyer copy includes a digit or price`);
  }
  for (const link of links) {
    const text = `${link.href} ${link.anchor} ${link.note}`;
    if (/\d|\$/.test(`${link.anchor} ${link.note}`)) {
      throw new Error(`${market.slug} buyer link copy includes a digit or price`);
    }
    if (/beatbox|bumble|redbull|dazed\.com|bloom\.com/i.test(link.href)) {
      throw new Error(`${market.slug} buyer link href is not allowed: ${link.href}`);
    }
    if (link.href === "/insights/college-marketing-agency") {
      throw new Error(`${market.slug} buyer links must not repeat the money page`);
    }
    if (/intern|student-run|campus network|schools a brief can name|ROAS|return on ad spend|\bviews\b|\bimpressions\b|\battendance\b|\bsales\b/i.test(text)) {
      throw new Error(`${market.slug} buyer link includes a banned term`);
    }
  }

  return { heading, answer, linksHeading, links };
}
