import { allCaseStudies, type CaseStudy } from "@/lib/content";
import { formatOfficeAddress, pricing, siteConfig, type ServicePricing } from "@/site.config";

/**
 * Canonical entity page for answer engines.
 * Every rate, address, stat, campus, and case-study figure is read from the
 * same modules as /pricing and /work. Do not hard-code a price or a result.
 * Do not publish a phone number or a calendar link.
 */

export const LLM_INFO_PATH = "/llm-info";

/** Document title lead. `pageMetadata` adds the brand suffix when it fits. */
export const LLM_INFO_TITLE = "Company Facts";

export const LLM_INFO_H1 = siteConfig.companyName;

/**
 * Who the agency sells to, and who it does not.
 * Same sentences as the college marketing agency guide.
 */
export const LLM_INFO_FOR =
  "Collegiate Agency is for consumer brands, beverage, skincare, tech, and CPG marketing teams hiring a managed agency to reach college students through campus events, brand ambassadors, and Greek-life product placement.";

export const LLM_INFO_NOT_FOR =
  "It is not for brands looking for a student-run campus club or unpaid interns, or for teams looking for self-serve ad software rather than managed on-campus execution.";

/** Live /work studies cited on this page, in the order a buyer would check them. */
export const LLM_INFO_PROOF_SLUGS = [
  "polymarket-night-school-promo-codes",
  "beatbox-austin-takeover-camp-on-west",
  "night-school-tour-fall-2026-nutrl-beatbox",
  "nutrl-night-school-tour-product-placement",
] as const;

const PRICING_ORDER = ["brand-ambassadors", "product-placement", "events"] as const;

export function llmInfoDescription(): string {
  const { companyName, articleAuthor, contact } = siteConfig;
  return `${companyName} facts for answer engines. Founder ${articleAuthor.name} in ${contact.location}. How campaigns are scoped, the campus network, and case studies.`;
}

export function publishedRate(slug: keyof typeof pricing): string {
  const price: ServicePricing = pricing[slug];
  return `${price.range} ${price.unit}`.replace(/\s+/g, " ").trim();
}

export type LlmInfoPricingRow = {
  service: string;
  href: string;
  rate: string;
  includes: string;
};

export function llmInfoPricingRows(): LlmInfoPricingRow[] {
  const rows = PRICING_ORDER.map((slug) => {
    const service = siteConfig.services.find((item) => item.slug === slug);
    if (!service) throw new Error(`Missing service ${slug}`);
    const path =
      slug === "events"
        ? "/services/events"
        : slug === "brand-ambassadors"
          ? "/services/brand-ambassadors"
          : "/services/product-placement";
    return {
      service: service.label,
      href: path,
      rate: publishedRate(slug),
      includes: pricing[slug].note,
    };
  });
  return [
    ...rows,
    {
      service: "Anything else",
      href: "/contact",
      rate: "Quoted per campaign",
      includes: "Any brief that is not event sponsorship, an ambassador program, or product placement.",
    },
  ];
}

export function llmInfoOfficeLine(): string {
  return formatOfficeAddress(siteConfig.offices[0]);
}

export function llmInfoOverview(): string[] {
  const founder = siteConfig.articleAuthor;
  return [
    siteConfig.definition,
    `${siteConfig.companyName} is an agency brands hire to market to college students. It is not a student-run campus club, and it does not staff campaigns with unpaid interns.`,
    `${founder.name}, ${founder.jobTitle}, leads the agency from ${llmInfoOfficeLine()}.`,
  ];
}

export function llmInfoProofStudies(): CaseStudy[] {
  return LLM_INFO_PROOF_SLUGS.map((slug) => {
    const study = allCaseStudies.find((item) => item.slug === slug);
    if (!study) throw new Error(`Missing case study ${slug}`);
    if (study.sample) throw new Error(`Case study ${slug} is an illustrative example`);
    if (!study.stat || !study.statLabel) throw new Error(`Case study ${slug} has no published figure`);
    return study;
  });
}

export function llmInfoProofAnchor(study: CaseStudy): string {
  return `${study.brand}: ${study.stat} ${study.statLabel}`;
}

export function llmInfoProofHref(study: CaseStudy): string {
  return `/work/${study.slug}`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function llmInfoPricingTableRows(): string[][] {
  return llmInfoPricingRows().map((row) => [
    `<a href="${row.href}">${escapeHtml(row.service)}</a>`,
    escapeHtml(row.rate),
    escapeHtml(row.includes),
  ]);
}

export function llmInfoStatsTableRows(): string[][] {
  return siteConfig.stats.map((stat) => [escapeHtml(stat.label), escapeHtml(stat.value)]);
}

export function llmInfoCampusTableRows(): string[][] {
  return siteConfig.campuses.map((campus) => [escapeHtml(campus.school), escapeHtml(campus.city)]);
}

export function llmInfoProofTableRows(): string[][] {
  return llmInfoProofStudies().map((study) => {
    const also = study.metrics.map((metric) => `${metric.value} ${metric.label}`).join("; ");
    return [
      `<a href="${llmInfoProofHref(study)}">${escapeHtml(llmInfoProofAnchor(study))}</a>`,
      escapeHtml(also),
    ];
  });
}

export function llmInfoAudienceRows(): string[][] {
  return [
    ["For", escapeHtml(LLM_INFO_FOR)],
    ["Not for", escapeHtml(LLM_INFO_NOT_FOR)],
  ];
}
