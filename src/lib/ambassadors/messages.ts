import { campusTargetLabel } from "@/lib/ambassadors/campuses";
import { firstName } from "@/lib/ambassadors/student";
import { TO_BE_CONFIRMED, type Campaign } from "@/lib/ambassadors/types";

export function formatPay(cents: number | null): string {
  if (cents == null) return TO_BE_CONFIRMED;
  return (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
}

function clip(value: string, max: number): string {
  const text = value.trim();
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1)}…`;
}

export function questionnaireSms(name: string, url: string): string {
  return `Collegiate Agency: hi ${firstName(name)}, finish your ambassador application (about 5 minutes): ${url}`;
}

export function welcomeSms(url: string): string {
  return `You're approved for the Collegiate Agency ambassador network. Log in with this phone number: ${url}`;
}

export function waitlistSms(): string {
  return "Thanks for applying to Collegiate Agency. We're keeping you on the waitlist, and you can reapply later.";
}

export function selectedSms(brand: string, title: string, url: string): string {
  return `You're selected for ${brand}: ${title}. Details are in your portal: ${url}`;
}

export function passedSms(brand: string, title: string): string {
  return `Thanks for applying to ${brand}: ${title}. We didn't select you for this one. More campaigns show up in your portal when they fit your campus.`;
}

export function blastSms(campaign: Campaign, url: string): string {
  const where = campusTargetLabel(campaign.campusScope, campaign.campusKeys);
  return [
    `${campaign.brandName}: ${campaign.title}.`,
    `Pay: ${formatPay(campaign.payCents)}.`,
    `When: ${campaign.dateLabel || TO_BE_CONFIRMED}.`,
    `Campus: ${where}.`,
    `Deliverables: ${clip(campaign.deliverables || TO_BE_CONFIRMED, 80)}.`,
    `Apply: ${url}`,
  ].join(" ");
}
