import { ogContentType, ogSize, renderOgCard } from "@/lib/og-card";
import { pricing } from "@/site.config";

export const alt = 'Collegiate Agency campus events, with packages from the custom quote range.';
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgCard({
    kicker: 'Events',
    title: 'Campus activations',
    accent: 'Events run $1,000 to $150,000.',
    detail: pricing.events.range,
  });
}
