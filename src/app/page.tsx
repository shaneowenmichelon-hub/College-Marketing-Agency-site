import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowRight,
  CalendarHeart,
  Users,
  PackageOpen,
  Target,
  MapPin,
  Wallet,
  ClipboardList,
  Sparkles,
  ShieldCheck,
  Rocket,
} from "lucide-react";
import { pricing, siteConfig, testimonials } from "@/site.config";
import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/motion/Reveal";
import { Badge } from "@/components/ui/Badge";
import { Hero } from "@/components/home/Hero";
import { getHeroPhotos } from "@/lib/hero-photos";
import { SectionHeading } from "@/components/SectionHeading";
import { ServiceCard } from "@/components/ServiceCard";
import { ProcessStep } from "@/components/ProcessStep";
import { CampusGrid } from "@/components/CampusGrid";
import { CaseStudyCover } from "@/components/work/CaseStudyCover";
import { CTASection } from "@/components/CTASection";
import { FaqPageJsonLd, ServiceFaq } from "@/components/services/ServiceFaq";
import { caseStudies, posts, formatDate } from "@/lib/content";
import { homeFaqs } from "@/lib/home-faq";
import { HOME_DESCRIPTION, HOME_TITLE_LEAD, pageMetadata, SHARE_CARD_IMAGE } from "@/lib/seo";

// Below-the-fold enhancements. SSR stays on so the copy and photos are in the
// HTML; their client code loads in a separate chunk.
const TestimonialMarquee = dynamic(() =>
  import("@/components/TestimonialMarquee").then((mod) => mod.TestimonialMarquee),
);
const CampusAttentionJourney = dynamic(() =>
  import("@/components/home/CampusAttentionJourney").then((mod) => mod.CampusAttentionJourney),
);
const EventImage = dynamic(() => import("@/components/EventImage").then((mod) => mod.EventImage));
const LeadMagnet = dynamic(() => import("@/components/LeadMagnet").then((mod) => mod.LeadMagnet));
const StickyMobileCTA = dynamic(() =>
  import("@/components/home/StickyMobileCTA").then((mod) => mod.StickyMobileCTA),
);

/**
 * The homepage names the committed PNG rather than the generated route.
 *
 * This is the link people actually send, so it gets the most forgiving path
 * available: a plain static file, no on-demand render, no query-string image
 * URL, no edge runtime between the scraper and the picture. Several unfurlers
 * fetch with no cookies, no redirects and a short timeout, and iMessage gives
 * you one shot at it before caching the result for a long time.
 *
 * /share-card.png is generated FROM app/opengraph-image.tsx, so the artwork is
 * still defined once in React — see src/lib/og-share-card.tsx for how to
 * regenerate it. Bump SHARE_CARD_VERSION in src/lib/seo.ts when it changes.
 */
export const metadata = pageMetadata({
  title: HOME_TITLE_LEAD,
  description: HOME_DESCRIPTION,
  path: "/",
  images: [SHARE_CARD_IMAGE],
});

const serviceIcons = {
  events: CalendarHeart,
  "brand-ambassadors": Users,
  "product-placement": PackageOpen,
} as const;

const process = [
  {
    title: "Understand the goal",
    body: "We start with the outcome you're after, whether that's awareness, trial, sign-ups, or sales, then work backward from there.",
    icon: Target,
  },
  {
    title: "Pin down the audience",
    body: "Which students, which schools, which scenes. We define exactly who we're trying to reach and where they already are.",
    icon: MapPin,
  },
  {
    title: "Stretch the budget",
    body: "We map spend to impact so every dollar shows up on the ground and online, with no waste and no vanity metrics.",
    icon: Wallet,
  },
  {
    title: "Build the media plan",
    body: "Events, ambassadors, and product placement combined into one plan built to actually move your number.",
    icon: ClipboardList,
  },
];

const guideLink =
  "font-semibold text-accent underline decoration-accent/30 underline-offset-2 hover:decoration-accent";

const whyUs = [
  {
    title: "Culturally native",
    body: "We don't study campus culture from the outside. We run it, so your brand shows up fluent, not forced.",
    icon: Sparkles,
  },
  {
    title: "On the ground and online",
    body: "Physical activations and social content working together, so a moment on campus becomes a moment in the feed.",
    icon: Rocket,
  },
  {
    title: "A vetted student network",
    body: "Real students, screened and trained, not a spreadsheet of random handles.",
    icon: ShieldCheck,
  },
  {
    title: "Turnkey execution",
    body: "Strategy, staffing, logistics, and reporting handled. You get the results without the operational lift.",
    icon: ClipboardList,
  },
];

export default function HomePage() {
  const faqs = homeFaqs();
  return (
    <>
      <FaqPageJsonLd items={faqs} path="/" />
      <Hero heroPhotos={getHeroPhotos()} />

      {/* Testimonials - slow marquee (brand logos now live in the hero) */}
      <Section tone="muted" className="py-12 sm:py-16">
        <Reveal className="text-center">
          <span className="sticker mono-label bg-[color:var(--accent-2)] px-3 py-1.5 text-[11px] font-bold text-ink">
            <Sparkles className="h-3.5 w-3.5" />
            Word on campus
          </span>
          <h2 className="mt-5 font-display text-2xl font-bold text-ink sm:text-3xl">
            Don&rsquo;t just take our word for it.
          </h2>
        </Reveal>
        <div className="mt-10">
          <TestimonialMarquee testimonials={testimonials} />
        </div>
      </Section>

      {/* Positioning */}
      <Section tone="muted">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <SectionHeading
            eyebrow="What we do"
            title="A modern college-marketing agency built for how students actually live."
            intro="Legacy campus-media shops sell you posters and email blasts. We connect your brand to students through the things they show up for: the events they go to, the friends they trust, and the feeds they scroll. It's marketing that feels native to campus, because it is."
          />
          <Reveal delay={0.1}>
            <EventImage index={1} aspect="aspect-[5/4]" />
          </Reveal>
        </div>
      </Section>

      <CampusAttentionJourney />

      {/* Services */}
      <Section tone="light">
        <SectionHeading
          eyebrow="Services"
          title="Three ways to reach students, one integrated plan."
          intro="Run them on their own or stack them together. Either way, it's one team and one plan."
        />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {siteConfig.services.map((s, i) => (
            <ServiceCard
              key={s.slug}
              icon={serviceIcons[s.slug]}
              title={s.label}
              blurb={s.blurb}
              href={s.href}
              price={`${pricing[s.slug].range} ${pricing[s.slug].unit}`}
              index={i}
            />
          ))}
        </div>
      </Section>

      {/* Process */}
      <Section tone="muted">
        <SectionHeading
          eyebrow="Our process"
          title="How a campaign comes together."
          intro="A simple, repeatable path from goal to plan, designed to make your budget work harder."
        />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {process.map((p, i) => (
            <ProcessStep
              key={p.title}
              step={i + 1}
              title={p.title}
              body={p.body}
              index={i}
            />
          ))}
        </div>
      </Section>

      {/* Campus network */}
      <Section tone="light">
        <SectionHeading
          eyebrow="Campus network"
          title="On the campuses that matter."
          intro="The markets our network spans and is launching across: big-ten towns, SEC country, and major metros where students live, study, and go out."
        />
        <div className="mt-12">
          <CampusGrid />
        </div>
      </Section>

      {/* Work teaser */}
      <Section tone="muted">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="Work"
            title="The playbook, proven."
            intro="How events, ambassadors, and product placement move brands, shown through real campaign case studies and selected industry references."
          />
          <Reveal>
            <Link
              href="/work"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent"
            >
              See all work <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {caseStudies.map((c, i) => (
            <Reveal key={c.slug} delay={i * 0.08}>
              <Link
                href={`/work/${c.slug}`}
                className="group block h-full overflow-hidden rounded-2xl border border-[color:var(--border-on-light)] bg-surface shadow-soft transition-all card-press hover:-translate-y-1 hover:shadow-soft-lg"
              >
                <CaseStudyCover
                  scene={c.cover}
                  image={c.image}
                  imageAlt={c.imageAlt}
                  label={c.type}
                  className="aspect-[16/10] w-full"
                />
                <div className="p-6">
                  <Badge>{c.type}</Badge>
                  <h3 className="mt-3 font-display text-lg font-bold text-ink">
                    {c.headline}
                  </h3>
                  <p className="mt-2 text-sm text-[color:var(--muted-on-light)]">
                    {c.brand}
                    {c.stat && c.statLabel ? (
                      <>
                        {" · "}
                        <span className="font-semibold text-accent">
                          {c.stat} {c.statLabel}
                        </span>
                      </>
                    ) : null}
                  </p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Why us */}
      <Section tone="light">
        <SectionHeading
          eyebrow="Why us"
          title="The difference between reaching students and resonating with them."
        />
        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          {whyUs.map((w, i) => (
            <Reveal key={w.title} delay={i * 0.06}>
              <div className="flex gap-4 rounded-2xl border border-[color:var(--border-on-light)] bg-surface p-6 shadow-soft">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
                  <w.icon className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold text-ink">{w.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[color:var(--muted-on-light)]">
                    {w.body}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Student CTA band */}
      <Section tone="dark" mesh grain>
        <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <Reveal className="max-w-2xl">
            <Badge variant="lime" className="mb-4">
              For students
            </Badge>
            <h2 className="text-balance font-display text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
              Get paid to rep brands you actually love.
            </h2>
            <p className="mt-4 text-base text-[color:var(--muted-on-dark)] sm:text-lg">
              Join the ambassador network. Post, activate on campus, and earn -
              cash, free product, and real experience for your resume.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <Link
              href="/become-an-ambassador"
              className="inline-flex items-center gap-2 rounded-full bg-[color:var(--accent-2)] px-8 py-4 font-medium text-ink transition-transform hover:-translate-y-0.5"
            >
              Apply now <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>
        </div>
      </Section>

      {/* Insights teaser */}
      <Section tone="light">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="Insights"
            title="Notes from the ground."
            intro="Perspective on campus marketing, culture, and campus activations."
          />
          <Reveal>
            <Link
              href="/insights"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent"
            >
              All insights <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {posts.map((p, i) => (
            <Reveal key={p.slug} delay={i * 0.08}>
              <Link
                href={`/insights/${p.slug}`}
                className="group flex h-full flex-col rounded-2xl border border-[color:var(--border-on-light)] bg-surface p-6 shadow-soft transition-all card-press hover:-translate-y-1 hover:shadow-soft-lg"
              >
                <div className="flex items-center gap-3 text-xs text-[color:var(--muted-on-light)]">
                  <Badge>{p.category}</Badge>
                  <span>{formatDate(p.date)}</span>
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-ink group-hover:text-accent">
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

      {/* Social / Instagram placeholder */}
      <Section tone="light">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="Follow along"
            title="Campus, in real time."
            intro="Behind the scenes from activations and campus leaders across the network."
          />
          {(() => {
            const ig = siteConfig.socials.find((s) => s.label === "Instagram");
            return ig?.href ? (
              <Reveal>
                <a
                  href={ig.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent"
                >
                  Follow on Instagram <ArrowRight className="h-4 w-4" />
                </a>
              </Reveal>
            ) : null;
          })()}
        </div>
        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[8, 9, 10, 11].map((idx, i) => (
            <Reveal key={idx} delay={i * 0.06}>
              <EventImage index={idx} aspect="aspect-square" />
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Lead magnet */}
      <LeadMagnet />

      {/* Buyer guides: one-way exact anchors to the ranking owner pages. */}
      <Section tone="muted">
        <SectionHeading
          eyebrow="Buyer guides"
          title="Buyer guides for brands"
          intro="These Insights pages are the buyer guides. This homepage is where a brand sees why Collegiate Agency exists and starts a campaign."
        />
        <div className="mt-8 max-w-3xl space-y-4 text-base leading-relaxed text-[color:var(--muted-on-light)] sm:text-lg">
          <p>
            A brand still choosing a{" "}
            <Link href="/insights/college-marketing-agency" className={guideLink}>
              college marketing agency
            </Link>{" "}
            can read that guide first. The same set covers{" "}
            <Link href="/insights/campus-recruiting-marketing" className={guideLink}>
              college recruitment advertising
            </Link>
            , the{" "}
            <Link href="/insights/switching-campus-marketing-agencies" className={guideLink}>
              agency transition process
            </Link>
            , and{" "}
            <Link href="/insights/college-street-team-marketing" className={guideLink}>
              college street teams
            </Link>
            .
          </p>
          <p>
            Event and ambassador programs have guides for{" "}
            <Link href="/insights/college-sports-marketing-agency" className={guideLink}>
              college sports event marketing
            </Link>{" "}
            and a{" "}
            <Link href="/insights/college-brand-ambassador-program" className={guideLink}>
              campus brand ambassador
            </Link>{" "}
            roster. Creator and campaign work sits in{" "}
            <Link href="/insights/student-influencer-marketing" className={guideLink}>
              student influencer marketing
            </Link>{" "}
            and{" "}
            <Link href="/insights/college-marketing-campaigns" className={guideLink}>
              college advertising campaign management
            </Link>
            .
          </p>
          <p>
            Launch planning is in the{" "}
            <Link href="/insights/campus-product-launch" className={guideLink}>
              campus brand rollout
            </Link>{" "}
            guide, and channel planning is in{" "}
            <Link href="/insights/college-marketing-strategy" className={guideLink}>
              college marketing strategies
            </Link>
            . Creator discovery is covered under{" "}
            <Link href="/insights/campus-influencers" className={guideLink}>
              campus influencers
            </Link>
            , and sponsorship questions sit with{" "}
            <Link href="/insights/college-event-sponsorship" className={guideLink}>
              ncaa event sponsorship opportunities
            </Link>
            .
          </p>
          <p>
            One published campus signup write-up is{" "}
            <Link href="/work/polymarket-night-school-promo-codes" className={guideLink}>
              Polymarket Night School promo codes
            </Link>
            . Through Oct 8, 2026, the five codes delivered 449 new Polymarket accounts, and 336 of them (75%) placed at least one trade, for 4,911 trades in total.
          </p>
        </div>
      </Section>

      <Section id="faq" tone="light" className="scroll-mt-24">
        <SectionHeading
          eyebrow="FAQ"
          title="Questions brands ask about Collegiate Agency."
          intro="The same answers are in the FAQPage structured data on this page."
        />
        <ServiceFaq items={faqs} />
      </Section>

      {/* Final CTA */}
      <CTASection
        eyebrow="Let's talk"
        title="Ready to reach students?"
        intro="Tell us what you're launching. We'll come back with a plan for how to put it in front of the right campuses."
        primary={{ label: "Tell us what you're launching", href: "/contact", variant: "lime" }}
        secondary={{ label: "Explore services", href: "/services" }}
      />

      {/* Mobile-only sticky prompt (appears after the hero) */}
      <StickyMobileCTA />
    </>
  );
}
