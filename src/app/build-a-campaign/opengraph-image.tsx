import { ogContentType, ogSize, renderOgCard } from "@/lib/og-card";

export const alt = 'Build a Collegiate Agency campus campaign. Events run $1,000 to $150,000. Everything else is a custom quote.';
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgCard({
    kicker: 'Build a campaign',
    title: 'Scope a campaign',
    accent: 'A custom quote within one business day.',
  });
}
