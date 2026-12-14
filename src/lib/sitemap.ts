import type { MetadataRoute } from "next";
import { siteConfig } from "@/site.config";
import { allCaseStudies, posts } from "@/lib/content";
import { insightTopicPath, insightTopicSitemapLastModified, insightTopics } from "@/lib/insight-topics";
import { cityPath, publishedMarkets } from "@/lib/campus-markets";
import { articleSchemaDateModified } from "@/lib/seo";
import { STATIC_ROUTE_UPDATED } from "@/lib/route-updated";

function lastModified(iso: string): Date {
  // Date-only values are pinned to UTC so the sitemap does not shift with the build timezone.
  return new Date(iso.length === 10 ? `${iso}T00:00:00.000Z` : iso);
}

function newerStamp(a: string, b: string): string {
  return a > b ? a : b;
}

function routePath(route: string): string {
  return route === "/" ? "" : route;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export default function sitemap(): MetadataRoute.Sitemap {
  // Canonical, indexable routes only. Excludes gated/private pages
  // (/portal/*, /private-ops-7f3a, /zmm-affiliate-command), noindex legal
  // pages (/terms, /privacy), and illustrative sample case studies.
  const routes = Object.keys(STATIC_ROUTE_UPDATED);

  const latestArticle = posts.reduce((latest, post) => {
    const stamp = articleSchemaDateModified(post);
    return stamp > latest ? stamp : latest;
  }, "");

  const staticEntries: MetadataRoute.Sitemap = routes.map((route) => {
    const stamped = STATIC_ROUTE_UPDATED[route];
    const iso = route === "/insights" && latestArticle ? newerStamp(latestArticle, stamped) : stamped;
    return {
      url: `${siteConfig.url}${routePath(route)}`,
      lastModified: lastModified(iso),
      changeFrequency: "monthly" as const,
      priority: route === "/" ? 1 : 0.7,
    };
  });

  const workEntries: MetadataRoute.Sitemap = allCaseStudies
    .filter((study) => !study.sample)
    .map((study) => ({
      url: `${siteConfig.url}/work/${study.slug}`,
      // Every published study has dateModified or date. The /work route date
      // applies only when a study has neither. It is not the build time.
      lastModified: lastModified(study.dateModified ?? study.date ?? STATIC_ROUTE_UPDATED["/work"]),
      changeFrequency: "monthly",
      priority: 0.7,
    }));

  const articleEntries: MetadataRoute.Sitemap = posts.map((post) => {
    const images = [
      ...(post.image ? [`${siteConfig.url}${post.image}`] : []),
      ...post.body.filter((block) => block.type === "figure").map((block) => `${siteConfig.url}${block.src}`),
    ];
    return {
      url: `${siteConfig.url}/insights/${post.slug}`,
      lastModified: lastModified(articleSchemaDateModified(post)),
      changeFrequency: "monthly" as const,
      priority: 0.7,
      ...(images.length ? { images: [...new Set(images)] } : {}),
    };
  });

  const cityEntries: MetadataRoute.Sitemap = publishedMarkets().map((market) => ({
    url: `${siteConfig.url}${cityPath(market.slug)}`,
    // CampusMarket.dateModified is required. City pages have no other date.
    lastModified: lastModified(market.dateModified),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const topicEntries: MetadataRoute.Sitemap = insightTopics.map((topic) => ({
    url: `${siteConfig.url}${insightTopicPath(topic.slug)}`,
    lastModified: lastModified(insightTopicSitemapLastModified(topic.slug)),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticEntries, ...cityEntries, ...workEntries, ...topicEntries, ...articleEntries];
}

/**
 * Sitemap 0.9 requires loc, lastmod, changefreq, priority, then any extension
 * elements. Next.js `resolveSitemap` writes image:image before lastmod, so a
 * schema read drops lastmod on every URL that lists images.
 */
export function renderSitemapXml(entries: MetadataRoute.Sitemap): string {
  const hasImages = entries.some((item) => Boolean(item.images?.length));
  let content = '<?xml version="1.0" encoding="UTF-8"?>\n';
  content += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"';
  if (hasImages) content += ' xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"';
  content += ">\n";

  for (const item of entries) {
    content += "<url>\n";
    content += `<loc>${escapeXml(item.url)}</loc>\n`;
    if (item.lastModified) {
      const serialized = item.lastModified instanceof Date ? item.lastModified.toISOString() : item.lastModified;
      content += `<lastmod>${escapeXml(serialized)}</lastmod>\n`;
    }
    if (item.changeFrequency) {
      content += `<changefreq>${item.changeFrequency}</changefreq>\n`;
    }
    if (typeof item.priority === "number") {
      content += `<priority>${item.priority}</priority>\n`;
    }
    if (item.images?.length) {
      for (const image of item.images) {
        content += `<image:image>\n<image:loc>${escapeXml(image)}</image:loc>\n</image:image>\n`;
      }
    }
    content += "</url>\n";
  }

  content += "</urlset>\n";
  return content;
}
