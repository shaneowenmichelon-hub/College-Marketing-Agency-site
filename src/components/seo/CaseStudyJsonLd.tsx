import { siteConfig } from "@/site.config";
import { caseStudyDescription, type CaseStudy } from "@/lib/content";
import { ORGANIZATION_ID, absoluteUrl, articleAuthorStructuredData } from "@/lib/seo";

/**
 * Article schema for a real case study. Sample studies render nothing.
 * Kept out of the root JSON-LD module so the layout does not load article files.
 * The author is the shared founder Person. The publisher is the organization
 * `@id` already emitted by the layout. `about` is the client named on the page.
 */
function articleAbout(study: CaseStudy) {
  const names = study.aboutBrands?.length ? study.aboutBrands : [study.brand];
  const orgs = names.map((name) => ({ "@type": "Organization" as const, name }));
  return orgs.length === 1 ? orgs[0] : orgs;
}

/** ItemList of the featured /work cards, in that order. */
export function WorkItemListJsonLd({ studies }: { studies: CaseStudy[] }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: studies.map((study, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${siteConfig.url}/work/${study.slug}`,
      name: study.headline,
    })),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function CaseStudyArticleJsonLd({ study }: { study: CaseStudy }) {
  if (study.sample) return null;
  const url = `${siteConfig.url}/work/${study.slug}`;
  const published = study.date;
  const modified = study.dateModified ?? study.date;
  // Prefer the case-study photo. When a study has no photo, use the page's
  // existing Open Graph image so Article markup still has a raster image.
  const image = study.image
    ? absoluteUrl(study.image)
    : `${siteConfig.url}/work/${study.slug}/opengraph-image/${study.slug}`;
  const data = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: study.headline,
    description: caseStudyDescription(study),
    ...(published ? { datePublished: published } : {}),
    ...(modified ? { dateModified: modified } : {}),
    image,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    author: articleAuthorStructuredData(),
    publisher: { "@id": ORGANIZATION_ID },
    about: articleAbout(study),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
