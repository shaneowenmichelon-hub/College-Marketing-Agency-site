import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/motion/Reveal";
import { Badge } from "@/components/ui/Badge";
import { SectionHeading } from "@/components/SectionHeading";
import { CaseStudyCover } from "@/components/work/CaseStudyCover";
import { CurrentCampaigns } from "@/components/work/CurrentCampaigns";
import { CTASection } from "@/components/CTASection";
import { BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { FaqPageJsonLd, ServiceFaq } from "@/components/services/ServiceFaq";
import { WorkItemListJsonLd } from "@/components/seo/CaseStudyJsonLd";
import { workCaseStudies } from "@/lib/content";
import {
  caseStudyBlurb,
  WORK_DESCRIPTION,
  WORK_FAQ_TITLE,
  WORK_H1,
  WORK_TITLE,
  workFaqs,
  workIntro,
} from "@/lib/indexable-pages";
import { pageMetadata } from "@/lib/seo";
import { CopyBlocks } from "@/components/seo/CopyBlocks";

export const metadata = pageMetadata({
  title: WORK_TITLE,
  description: WORK_DESCRIPTION,
  path: "/work",
});

export default function WorkPage() {
  const faqs = workFaqs();
  const caseStudies = workCaseStudies();
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Work", path: "/work" },
        ]}
      />
      <FaqPageJsonLd items={faqs} path="/work" />
      <WorkItemListJsonLd studies={caseStudies} />
      <Section tone="light">
        <SectionHeading
          as="h1"
          eyebrow="Work"
          title={WORK_H1}
          intro={
            <>
              These write-ups show what hiring a{" "}
              <Link
                href="/insights/college-marketing-agency"
                className="font-semibold text-accent underline decoration-accent/30 underline-offset-2 hover:decoration-accent"
              >
                campus marketing agency
              </Link>{" "}
              looks like in practice.
            </>
          }
        />
      </Section>

      <Section tone="muted" className="pt-0">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {caseStudies.map((c, i) => (
            <Reveal key={c.slug} delay={i * 0.06}>
              <Link
                href={`/work/${c.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[color:var(--border-on-light)] bg-surface shadow-soft transition-all card-press hover:-translate-y-1 hover:shadow-soft-lg"
              >
                <CaseStudyCover
                  scene={c.cover}
                  image={c.image}
                  imageAlt={c.imageAlt}
                  label={c.type}
                  className="aspect-[16/10] w-full"
                />
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center gap-2">
                    <Badge>{c.type}</Badge>
                    {c.sample && (
                      <span className="mono-label rounded-[2px] border-2 border-ink px-2 py-0.5 text-[9px] font-bold text-[color:var(--muted-on-light)]">
                        Industry example
                      </span>
                    )}
                  </div>
                  <p className="mono-label mt-3 text-[11px] font-bold text-ink">{c.brand}</p>
                  {c.campuses ? (
                    <p className="mono-label mt-1 text-[11px] font-bold text-ink">{c.campuses}</p>
                  ) : null}
                  {c.stat && c.statLabel ? (
                    <div className="mt-4">
                      <div className="font-display text-4xl font-bold tracking-tight text-accent">
                        {c.stat}
                      </div>
                      <div className="text-sm text-[color:var(--muted-on-light)]">
                        {c.statLabel}
                      </div>
                    </div>
                  ) : null}
                  <h3 className="mt-4 font-display text-lg font-bold text-ink">
                    {c.headline}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[color:var(--muted-on-light)]">
                    {caseStudyBlurb(c)}
                  </p>
                  <p className="mt-1 text-sm text-[color:var(--muted-on-light)]">{c.brand}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                    View case study
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
        <CopyBlocks blocks={workIntro()} className="mt-12 max-w-3xl" />
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-[color:var(--muted-on-light)] sm:text-lg">
          Events, sampling, and street teams are{" "}
          <Link
            href="/insights/campus-field-marketing-agency"
            className="font-semibold text-accent underline decoration-accent/30 underline-offset-2 hover:decoration-accent"
          >
            campus field marketing
          </Link>
          , with staff on the ground for the date.
        </p>
        <CurrentCampaigns />
      </Section>

      <Section id="faq" tone="light" className="scroll-mt-24">
        <SectionHeading as="h2" eyebrow="FAQ" title={WORK_FAQ_TITLE} />
        <ServiceFaq items={faqs} />
      </Section>

      <CTASection
        title="Want your campaign here?"
        intro="Let's build something worth writing up."
        primary={{ label: "Get a plan and pricing", href: "/contact", variant: "lime" }}
      />
    </>
  );
}
