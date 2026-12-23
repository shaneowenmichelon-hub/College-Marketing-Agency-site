import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/motion/Reveal";
import { Badge } from "@/components/ui/Badge";
import { SectionHeading } from "@/components/SectionHeading";
import { CTASection } from "@/components/CTASection";
import { ArticleArt } from "@/components/insights/ArticleArt";
import { CollectionPageJsonLd, BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { posts, formatDate } from "@/lib/content";
import { insightTopicPath, insightTopics } from "@/lib/insight-topics";
import { INSIGHTS_DESCRIPTION, INSIGHTS_TITLE_LEAD, pageMetadata, resolveDocumentTitle } from "@/lib/seo";

export const metadata = pageMetadata({
  title: INSIGHTS_TITLE_LEAD,
  description: INSIGHTS_DESCRIPTION,
  path: "/insights",
});

const guideLink =
  "font-semibold text-accent underline decoration-accent/30 underline-offset-2 hover:decoration-accent";

export default function InsightsPage() {
  const [featured, ...rest] = posts;
  const documentTitle = resolveDocumentTitle(INSIGHTS_TITLE_LEAD).text;

  return (
    <>
      <CollectionPageJsonLd
        name={documentTitle}
        description={INSIGHTS_DESCRIPTION}
        path="/insights"
        items={posts.map((post) => ({ name: post.title, path: `/insights/${post.slug}` }))}
      />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Insights", path: "/insights" },
        ]}
      />
      <Section tone="light">
        <SectionHeading
          as="h1"
          eyebrow="Insights"
          title="Notes from the ground."
          intro="Practical, brand-facing perspective on campus marketing: case studies, product placement, ambassador campaigns, and event strategy that actually move students."
        />

        <nav aria-label="Insight topics" className="mt-10">
          <p className="mono-label mb-4 flex items-center gap-2 text-xs font-bold text-accent">
            <span aria-hidden className="inline-block h-2.5 w-2.5 bg-current" />
            Topics
          </p>
          <ul className="flex list-none flex-wrap gap-2 p-0">
            {insightTopics.map((topic) => (
              <li key={topic.slug}>
                <Link
                  href={insightTopicPath(topic.slug)}
                  className="inline-flex rounded-full border-2 border-ink bg-white px-3 py-1.5 text-sm font-semibold text-ink transition-colors hover:bg-[color:var(--accent-2)]"
                >
                  {topic.navLabel}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-10 rounded-2xl border border-[color:var(--border-on-light)] bg-surface p-6 shadow-soft sm:p-8">
          <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">
            Start with the buyer guides
          </h2>
          <div className="mt-4 max-w-3xl space-y-3 text-base leading-relaxed text-[color:var(--muted-on-light)]">
            <p>
              Start with the{" "}
              <Link href="/insights/college-marketing-agency" className={guideLink}>
                college marketing agency
              </Link>{" "}
              guide, then the{" "}
              <Link href="/insights/campus-product-launch" className={guideLink}>
                campus brand rollout
              </Link>{" "}
              and{" "}
              <Link href="/insights/campus-recruiting-marketing" className={guideLink}>
                college recruitment advertising
              </Link>{" "}
              pages. A brand leaving a current partner can read the{" "}
              <Link href="/insights/switching-campus-marketing-agencies" className={guideLink}>
                agency transition process
              </Link>{" "}
              next.
            </p>
            <p>
              Street and game-day programs are in the{" "}
              <Link href="/insights/college-street-team-marketing" className={guideLink}>
                college street teams
              </Link>{" "}
              and{" "}
              <Link href="/insights/college-sports-marketing-agency" className={guideLink}>
                college sports event marketing
              </Link>{" "}
              guides. Planning and sponsorship are in{" "}
              <Link href="/insights/college-marketing-strategy" className={guideLink}>
                college marketing strategies
              </Link>{" "}
              and{" "}
              <Link href="/insights/college-event-sponsorship" className={guideLink}>
                ncaa event sponsorship opportunities
              </Link>
              .
            </p>
            <p>
              The{" "}
              <Link href="/work/beatbox-austin-takeover-camp-on-west" className={guideLink}>
                BeatBox Austin takeover at CAMP on West
              </Link>{" "}
              is a published events example: CAMP on West&rsquo;s POS recorded 246 BeatBox items sold that night, 233 all-flavors units and 13 BeatBox cocktails.
            </p>
          </div>
        </div>

        {/* Featured */}
        <Reveal className="mt-12">
          <Link
            href={`/insights/${featured.slug}`}
            className="group grid overflow-hidden rounded-3xl border border-[color:var(--border-on-light)] bg-surface shadow-soft transition-all hover:shadow-soft-lg lg:grid-cols-2"
          >
            <ArticleArt
              slug={featured.slug}
              image={featured.image}
              imageAlt={featured.imageAlt}
              imageWidth={featured.imageWidth}
              imageHeight={featured.imageHeight}
              category={featured.category}
              art={featured.art}
              rounded="rounded-none"
              className="aspect-[16/10] w-full border-0 border-b border-[color:var(--border-on-light)] lg:border-b-0 lg:border-r"
            />
            <div className="flex flex-col justify-center p-8 lg:p-10">
              <div className="flex items-center gap-3 text-xs text-[color:var(--muted-on-light)]">
                <Badge>{featured.category}</Badge>
                <span>{formatDate(featured.date)}</span>
                <span>· {featured.readingTime}</span>
              </div>
              <h2 className="mt-4 font-display text-2xl font-bold text-ink group-hover:text-accent sm:text-3xl">
                {featured.title}
              </h2>
              <p className="mt-3 text-[color:var(--muted-on-light)]">{featured.excerpt}</p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                Read article <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        </Reveal>
      </Section>

      <Section tone="muted" className="pt-0">
        <div className="grid gap-6 md:grid-cols-2">
          {rest.map((p, i) => (
            <Reveal key={p.slug} delay={i * 0.08}>
              <Link
                href={`/insights/${p.slug}`}
                className="group flex h-full flex-col rounded-2xl border border-[color:var(--border-on-light)] bg-surface p-6 shadow-soft transition-all card-press hover:-translate-y-1 hover:shadow-soft-lg"
              >
                <ArticleArt
                  slug={p.slug}
                  image={p.image}
                  imageAlt={p.imageAlt}
                  imageWidth={p.imageWidth}
                  imageHeight={p.imageHeight}
                  category={p.category}
                  art={p.art}
                  className="mb-5 aspect-[16/7] w-full"
                />
                <div className="flex items-center gap-3 text-xs text-[color:var(--muted-on-light)]">
                  <Badge>{p.category}</Badge>
                  <span>{formatDate(p.date)}</span>
                </div>
                <h3 className="mt-4 font-display text-xl font-bold text-ink group-hover:text-accent">
                  {p.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-[color:var(--muted-on-light)]">
                  {p.excerpt}
                </p>
                <span className="mt-4 text-xs font-medium text-[color:var(--muted-on-light)]">
                  {p.readingTime}
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </Section>

      <CTASection
        title="Want to reach students?"
        primary={{ label: "Tell us what you're launching", href: "/contact", variant: "lime" }}
        secondary={{ label: "Become an Ambassador", href: "/become-an-ambassador" }}
      />
    </>
  );
}
