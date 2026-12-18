import { ogContentType, ogSize, renderOgCard } from "@/lib/og-card";
import { pricing } from "@/site.config";

export const alt = 'Collegiate Agency scopes campus campaigns. Event sponsorship runs from $1,000 to $150,000.';
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgCard({
    kicker: 'Pricing',
    title: 'How we scope campaigns',
    accent: 'Event sponsorship range.',
    detail: `Event sponsorship ${pricing.events.range}. Ambassador programs and placement are custom quotes.`,
  });
}
