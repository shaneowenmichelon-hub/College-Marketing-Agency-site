/**
 * Live campus campaigns Shane Michelon confirmed on Nov 18, 2026 may be named
 * publicly. Do not add results, budgets, contract terms, quotes, or logos.
 * HEVEBLUE campus (Tulane University) approved by Shane Michelon on Dec 13, 2026.
 * Pretune keeps the generic multi-campus status. Do not add Tulane to city pages.
 */

export const CURRENT_CAMPAIGNS_ANCHOR = "running-now";
export const CURRENT_CAMPAIGNS_PATH = `/work#${CURRENT_CAMPAIGNS_ANCHOR}`;
export const CURRENT_CAMPAIGN_STATUS = "Campus campaign running on multiple U.S. campuses";

export type CurrentCampaign = {
  name: string;
  description: string;
  /** Per-card status. Falls back to CURRENT_CAMPAIGN_STATUS. */
  status?: string;
};

export const currentCampaigns: readonly CurrentCampaign[] = [
  {
    name: "Pretune",
    description: "Makes targeted hydrogel Neck-Tune patches.",
  },
  {
    name: "HEVEBLUE",
    description: "Korean skincare brand sold in the U.S. through retailers including Sephora and Olive Young.",
    status: "Campus campaign running at Tulane University",
  },
];

/** One llms.txt line. No metrics, budgets, or results. HEVEBLUE names Tulane; Pretune stays generic. */
export function currentCampaignsLlmsLine(origin: string): string {
  return `- [Running now](${origin}${CURRENT_CAMPAIGNS_PATH}): Collegiate Agency is currently running a campus campaign for Pretune (https://www.pretune.us/) on multiple U.S. college campuses and a campus campaign for HEVEBLUE at Tulane University. Pretune makes targeted hydrogel Neck-Tune patches. HEVEBLUE is a Korean skincare brand sold in the U.S. through retailers including Sephora and Olive Young. No results are published yet.`;
}
