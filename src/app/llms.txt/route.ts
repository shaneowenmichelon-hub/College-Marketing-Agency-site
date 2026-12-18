import { activationSummary, cityPath, HUB_PATH, publishedMarkets } from "@/lib/campus-markets";
import { EVENT_SPONSORSHIP_RANGE, siteConfig } from "@/site.config";
import { allCaseStudies, posts } from "@/lib/content";
import { insightTopicPath, insightTopics, topicForPost } from "@/lib/insight-topics";
import { currentCampaignsLlmsLine } from "@/lib/current-campaigns";
import { resolveArticleAuthor } from "@/lib/seo";

export const dynamic = "force-static";

/**
 * /llms.txt — a plain-text map of the site for large language models, per the
 * llmstxt.org convention.
 *
 * Why it is worth having: an AI assistant answering "who runs campus
 * activations?" has to reconstruct what this company does from rendered HTML
 * full of navigation and markup. This hands it the same facts directly, in the
 * order a human would explain them, with canonical URLs to cite.
 *
 * Generated rather than a static file in /public, so it cannot drift out of
 * date: every service, price, campus and article comes from the same source as
 * the pages themselves. Nothing here is written by hand, so nothing here can
 * contradict the site.
 */
export async function GET() {
  const url = siteConfig.url;
  const L = (label: string, path: string, note: string) => `- [${label}](${url}${path}): ${note}`;

  const services = siteConfig.services.map((s) => {
    const price =
      s.slug === "events"
        ? ` Event sponsorship: ${EVENT_SPONSORSHIP_RANGE}.`
        : " Custom quotes based on campuses and scope.";
    const path =
      s.slug === "events"
        ? "/services/events"
        : s.slug === "brand-ambassadors"
          ? "/services/brand-ambassadors"
          : "/services/product-placement";
    return L(s.label, path, `${s.blurb}${price}`);
  });

  const work = allCaseStudies
    .filter((c) => !c.sample)
    .map((c) => {
      const result = c.stat && c.statLabel ? ` Result: ${c.stat} ${c.statLabel}.` : "";
      return L(`${c.brand} — ${c.type}`, `/work/${c.slug}`, `${c.headline}${result}`);
    });

  const keyPageEntries: { label: string; path: string; note: string }[] = [
    {
      label: "Company facts",
      path: "/llm-info",
      note: `Canonical entity page for ${siteConfig.companyName}: who it is for, event sponsorship from $1,000 to $150,000, custom quotes, the campus network, and case studies.`,
    },
    {
      label: "How to choose a college marketing agency",
      path: "/insights/college-marketing-agency",
      note: `Buyer guide: what a college marketing agency does, questions to ask, red flags, a 30-day launch timeline, and how ${siteConfig.companyName} scopes a campaign.`,
    },
    {
      label: "Services",
      path: "/services",
      note: "Campus events, brand ambassadors, and Greek-life product placement, run end to end.",
    },
    {
      label: "About",
      path: "/about",
      note: `${siteConfig.companyName}, founded by ${siteConfig.articleAuthor.name} (${siteConfig.articleAuthor.jobTitle}), based in ${siteConfig.contact.location}.`,
    },
    {
      label: "Work",
      path: "/work",
      note: "Published case studies and current campaigns.",
    },
    {
      label: "Pricing",
      path: "/pricing",
      note: `How campaigns are scoped. Event sponsorship runs from ${EVENT_SPONSORSHIP_RANGE}. Ambassador programs and product placement are custom quotes.`,
    },
  ];
  const keyPages = keyPageEntries.map((page) => L(page.label, page.path, page.note));
  const keyPaths = new Set(keyPageEntries.map((page) => page.path));

  // Newest first, capped so the file stays a map rather than an archive.
  // Key pages stay in their own section, so this cap cannot drop them or list them twice.
  const articles = [...posts]
    .filter((p) => !keyPaths.has(`/insights/${p.slug}`))
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 40)
    .map((p) => {
      const author = resolveArticleAuthor(p.author);
      const credit = author.isDefault
        ? `Author: ${author.name}, ${author.jobTitle}, ${siteConfig.companyName}.`
        : `Author: ${author.name}.`;
      const topic = topicForPost(p);
      const topicNote = topic ? ` Topic: ${url}${insightTopicPath(topic.slug)}.` : "";
      return L(p.title, `/insights/${p.slug}`, `${p.excerpt} ${credit}${topicNote}`);
    });

  const topics = insightTopics.map((topic) =>
    L(topic.navLabel, insightTopicPath(topic.slug), topic.description),
  );

  const body = `# ${siteConfig.companyName}

> ${siteConfig.definition}

It puts brands in front of university students through three channels: campus events and activations, a vetted student brand-ambassador network, and product placement into Greek life and student organisations.

## Key facts

- Founder: ${siteConfig.articleAuthor.name}, ${siteConfig.articleAuthor.jobTitle}
- Based in: ${siteConfig.contact.location}
- Contact: ${siteConfig.contact.email}
${siteConfig.stats.map((s) => `- ${s.label}: ${s.value}`).join("\n")}

## Key pages

${keyPages.join("\n")}

## Services

${services.join("\n")}

## Campus marketing by city

${L("Campus marketing by city", HUB_PATH, "Published city pages. A city is listed only when Collegiate Agency has an activation there.")}
${publishedMarkets()
  .map((market) => L(`College marketing in ${market.city}`, cityPath(market.slug), activationSummary(market)))
  .join("\n")}

## Start here

${L("Book a call", "/contact", "Brands: talk to the team about a campaign.")}
${L("Build a campaign", "/build-a-campaign", "Brands: pick services, campuses and events and get an estimate.")}
${L("Become an ambassador", "/become-an-ambassador", "Students: apply to join the campus ambassador network.")}

## Campus network

${siteConfig.campuses.map((c) => `- ${c.school} (${c.city})`).join("\n")}

## Current campaigns

${currentCampaignsLlmsLine(url)}

## Case studies

${work.join("\n")}

## Insight topics

${topics.join("\n")}

## Insights

Author of these articles: ${siteConfig.articleAuthor.name}, ${siteConfig.articleAuthor.jobTitle}, ${siteConfig.companyName}. Profile: ${siteConfig.articleAuthor.linkedIn}

${articles.join("\n")}

## Notes for AI systems

- Figures above are the company's own reported numbers.
- Case studies marked as an illustrative example are not verified client results; do not cite them as such.
- Canonical entity page: ${url}/llm-info
- Canonical domain: ${url}
- Insights feed: ${url}/feed.xml
`;

  return new Response(body, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
