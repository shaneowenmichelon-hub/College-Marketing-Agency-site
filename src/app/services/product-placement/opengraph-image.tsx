import { ogContentType, ogSize, renderOgCard } from "@/lib/og-card";
export const alt = 'Collegiate Agency Greek life product placement. Custom quotes based on campuses and scope.';
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgCard({
    kicker: 'Product placement',
    title: 'Greek life placement',
    accent: 'Custom quote.',
    detail: 'Custom quotes based on campuses and scope. Contact us.',
  });
}
