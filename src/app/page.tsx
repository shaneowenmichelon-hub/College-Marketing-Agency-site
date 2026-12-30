import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowRight } from "lucide-react";
import { pricing, siteConfig, testimonials } from "@/site.config";
import { Section } from "@/components/ui/Section";
import { Hero } from "@/components/home/Hero";
import { getHeroPhotos } from "@/lib/hero-photos";
import { SectionHeading } from "@/components/SectionHeading";
import { CampusGrid } from "@/components/CampusGrid";
import { CaseStudyCover } from "@/components/work/CaseStudyCover";
import { CTASection } from "@/components/CTASection";
import { FaqPageJsonLd, ServiceFaq } from "@/components/services/ServiceFaq";
import { caseStudies, posts } from "@/lib/content";
import { homeFaqs } from "@/lib/home-faq";
import { ComparisonTable } from "@/components/home/ComparisonTable";
import { CampusAttentionJourney } from "@/components/home/CampusAttentionJourney";
import { TestimonialMarquee } from "@/components/TestimonialMarquee";
import { HOME_DESCRIPTION, HOME_TITLE_LEAD, pageMetadata, SHARE_CARD_IMAGE } from "@/lib/seo";

const StickyMobileCTA = dynamic(() =>
  import("@/components/home/StickyMobileCTA").then((mod) => mod.StickyMobileCTA),
);

export const metadata = pageMetadata({
  title: HOME_TITLE_LEAD,
  description: HOME_DESCRIPTION,
  path: "/",
  images: [SHARE_CARD_IMAGE],
});

const process = [
  {
    title: "Send the brief",
    body: "Tell us the campuses, the dates, and the outcome you want. Collegiate Agency replies within one business day with a custom quote.",
  },
  {
    title: "Lock the plan",
    body: "We scope events, ambassadors, product placement, or a mix, then put it in a signed SOW.",
  },
  {
    title: "Get on campus",
    body: "A signed SOW can be boots on the ground in 7 days. The crew, the product, and the reporting plan go with it.",
  },
  {
    title: "Read what happened",
    body: "You get a clear recap of what ran, where it ran, and what to repeat on the next campus.",
  },
];

export default function HomePage() {
  const faqs = homeFaqs();
  return (
    <>
      <FaqPageJsonLd items={faqs} path="/" />
      <Hero heroPhotos={getHeroPhotos()} />

      <Section tone="light">
        <SectionHeading
          title="Pick the path that fits the brief."
          intro="Run one channel or stack them. Events run $1,000 to $150,000. Ambassador programs and product placement are custom quotes based on campuses and scope."
        />
        <ul className="mt-10 divide-y divide-[color:var(--border-on-light)] border-y border-[color:var(--border-on-light)]">
          {siteConfig.services.map((s) => (
            <li key={s.slug}>
              <Link
                href={s.href}
                className="flex min-h-16 flex-col gap-2 py-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <span>
                  <span className="block font-display text-2xl font-bold text-ink">{s.label}</span>
                  <span className="mt-1 block text-base text-[color:var(--muted-on-light)]">{s.blurb}</span>
                </span>
                <span className="flex items-center gap-3 text-sm font-semibold text-ink">
                  {`${pricing[s.slug].range} ${pricing[s.slug].unit}`.trim()}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <CampusAttentionJourney />

      <Section tone="light">
        <SectionHeading
          title="What brands say after the work."
          intro="These quotes are from people who hired the team. Each one is shown once."
        />
        <div className="mt-10">
          <TestimonialMarquee testimonials={testimonials} />
        </div>
      </Section>

      <Section tone="muted">
        <SectionHeading
          title="Why brands hire Collegiate Agency."
          intro="A side-by-side of what a brand gets here, what varies at other shops, and what stays on your plate if you run campus work in-house."
        />
        <div className="mt-8">
          <ComparisonTable />
        </div>
      </Section>

      <Section tone="light">
        <SectionHeading
          title="How a campaign comes together."
          intro="A short path from brief to campus, built for brand teams that need a quote and a date."
        />
        <ol className="mt-10 grid gap-8 sm:grid-cols-2">
          {process.map((step) => (
            <li key={step.title} className="border-t border-[color:var(--border-on-light)] pt-5">
              <h3 className="font-display text-xl font-bold text-ink">{step.title}</h3>
              <p className="mt-2 text-base leading-relaxed text-[color:var(--muted-on-light)]">{step.body}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="muted">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            title="Campaigns already on the record."
            intro="Case studies from campus ambassador work and product placement, with the figures those write-ups already publish."
          />
          <Link href="/work" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-accent">
            See all work <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {caseStudies.map((c) => (
            <Link
              key={c.slug}
              href={`/work/${c.slug}`}
              className="group block h-full overflow-hidden border border-[color:var(--border-on-light)] bg-white"
            >
              <CaseStudyCover
                scene={c.cover}
                image={c.image}
                imageAlt={c.imageAlt}
                label={c.type}
                className="aspect-[16/10] w-full"
              />
              <div className="p-5">
                <p className="text-sm text-[color:var(--muted-on-light)]">{c.type}</p>
                <h3 className="mt-2 font-display text-lg font-bold text-ink">{c.headline}</h3>
                <p className="mt-2 text-sm text-[color:var(--muted-on-light)]">
                  {c.brand}
                  {c.stat && c.statLabel ? (
                    <>
                      {" · "}
                      <span className="font-semibold text-ink">
                        {c.stat} {c.statLabel}
                      </span>
                    </>
                  ) : null}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </Section>

      <Section tone="light">
        <SectionHeading
          title="On the campuses that matter."
          intro="The published network covers 21 campuses. A brand chooses schools from that list or names the campuses that matter."
        />
        <div className="mt-10">
          <CampusGrid />
        </div>
      </Section>

      <Section tone="muted">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            title="Notes from the ground."
            intro="Brand-facing guides on campus events, ambassadors, sampling, and sponsorship."
          />
          <Link href="/insights" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-accent">
            All insights <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <ul className="mt-8 columns-1 gap-x-10 sm:columns-2 lg:columns-3">
          {posts.map((p) => (
            <li key={p.slug} className="mb-3 break-inside-avoid">
              <Link href={`/insights/${p.slug}`} className="inline-flex min-h-11 items-center text-sm font-medium text-ink underline-offset-4 hover:underline">
                {p.title}
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="faq" tone="light" className="scroll-mt-24">
        <SectionHeading
          title="Questions brands ask about Collegiate Agency."
          intro="The same answers are in the FAQPage structured data on this page."
        />
        <ServiceFaq items={faqs} />
      </Section>

      <CTASection
        title="Ready to reach students?"
        intro="Tell us what you're launching. We'll come back with a plan for how to put it in front of the right campuses."
        primary={{ label: "Tell us what you're launching", href: "/contact", variant: "lime" }}
        secondary={{ label: "Explore services", href: "/services" }}
      />

      <Section tone="light">
        <div className="flex flex-col items-start justify-between gap-6 border border-[color:var(--border-on-light)] p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[color:var(--muted-on-light)]">For students</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-ink sm:text-3xl">
              Get paid to rep brands you actually love.
            </h2>
            <p className="mt-3 text-base text-[color:var(--muted-on-light)]">
              The ambassador application is separate from the brand inquiry form. Students apply, get matched, and work campus jobs.
            </p>
          </div>
          <Link
            href="/become-an-ambassador"
            className="inline-flex min-h-12 items-center gap-2 rounded-[4px] border border-ink px-5 text-sm font-semibold text-ink"
          >
            Apply now <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </Section>

      <StickyMobileCTA />
    </>
  );
}
