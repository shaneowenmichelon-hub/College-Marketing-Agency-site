import { ogContentType, ogSize, renderOgCard } from "@/lib/og-card";
export const alt = 'Collegiate Agency brand ambassador programs. Custom quotes based on campuses and scope.';
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgCard({
    kicker: 'Brand ambassadors',
    title: 'A vetted student network',
    accent: 'Custom quote.',
    detail: 'Custom quotes based on campuses and scope. Contact us.',
  });
}
