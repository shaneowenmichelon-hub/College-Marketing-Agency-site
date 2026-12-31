import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/SectionHeading";
import { Button } from "@/components/ui/Button";
import { BreadcrumbJsonLd, ServicesJsonLd, WebPageJsonLd } from "@/components/seo/JsonLd";
import { CapabilityBlock } from "@/components/services/CapabilityBlock";
import { IconCardGrid } from "@/components/services/IconCardGrid";
import { FaqPageJsonLd, ServiceFaq, ServiceReading } from "@/components/services/ServiceFaq";
import { publishedCityLinks } from "@/lib/campus-markets";
import { servicesHub } from "@/site.config";
import { pageMetadata, resolveDocumentTitle } from "@/lib/seo";
import { servicesHubFaqs, servicesHubReading } from "@/lib/services-hub-faq";
import type { ServiceFaq as ServiceFaqItem, ServiceReading as ServiceReadingCopy } from "@/lib/service-faqs";
import { Sparkles } from "lucide-react";
import Link from "next/link";

const servicesTitle = resolveDocumentTitle(servicesHub.documentTitle).text;

export const metadata = pageMetadata({
  title: servicesHub.documentTitle,
  description: servicesHub.description,
  path: "/services",
});

const { brands, students } = servicesHub;

function BrandsPanel({
  faqs,
  reading,
}: {
  faqs: ServiceFaqItem[];
  reading: ServiceReadingCopy;
}) {
  return (
    <div>
      <p className="max-w-2xl text-base leading-relaxed text-[color:var(--muted-on-light)] sm:text-lg">
        {brands.intro}
      </p>
      <p className="mt-4 text-sm font-semibold">
        <Link href="/pricing" className="text-accent">
          Events run $1,000 to $150,000. Everything else is a custom quote.
        </Link>
      </p>
      <div className="mt-14 space-y-16 lg:space-y-24">
        {brands.blocks.map((block, i) => {
          // Prefer explicit config ids; legacy blocks derive their anchor from the detail-page slug.
          const anchor = block.id ?? block.cta?.href.replace("/services/", "");
          return (
            <div key={block.heading} id={anchor} className="scroll-mt-24">
              <CapabilityBlock
                block={block}
                imageSide={i % 2 === 0 ? "left" : "right"}
                priority={i === 0 && block.image?.includes("/images/thaw-out/")}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-16">
        <SectionHeading eyebrow="For brand teams" title={reading.title} />
        <ServiceReading reading={reading} />
      </div>
      <div className="mt-16">
        <SectionHeading eyebrow="Cities" title="Campus marketing by city" />
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-[color:var(--muted-on-light)] sm:text-lg">
          Brands hiring for a named market can read{" "}
          {publishedCityLinks().map((link, index) => (
            <span key={link.href}>
              {index > 0 ? ", " : null}
              <Link href={link.href} className="font-semibold text-accent">
                {link.anchor}
              </Link>
            </span>
          ))}
          .
        </p>
      </div>
      <div className="mt-16">
        <SectionHeading eyebrow="Guides" title="Campaign guides for brand teams." />
        <div className="mt-6 max-w-3xl space-y-4 text-base leading-relaxed text-[color:var(--muted-on-light)] sm:text-lg">
          <p>
            Brand teams changing partners can follow the{" "}
            <Link href="/insights/switching-campus-marketing-agencies" className="font-semibold text-accent">
              agency transition process
            </Link>
            . Guides for{" "}
            <Link href="/insights/campus-recruiting-marketing" className="font-semibold text-accent">
              college recruitment advertising
            </Link>{" "}
            and{" "}
            <Link href="/insights/student-influencer-marketing" className="font-semibold text-accent">
              student influencer marketing
            </Link>{" "}
            sit on those owner pages.
          </p>
          <p>
            Planning notes for{" "}
            <Link href="/insights/college-marketing-strategy" className="font-semibold text-accent">
              college marketing strategies
            </Link>{" "}
            and{" "}
            <Link href="/insights/college-marketing-campaigns" className="font-semibold text-accent">
              college advertising campaign management
            </Link>{" "}
            live on the matching guides. Brands comparing{" "}
            <Link href="/insights/college-event-sponsorship" className="font-semibold text-accent">
              ncaa event sponsorship opportunities
            </Link>{" "}
            can use the sponsorship guide.
          </p>
          <p>
            A published promo-code program at campus shows is the{" "}
            <Link href="/work/polymarket-night-school-promo-codes" className="font-semibold text-accent">
              Polymarket Night School promo codes case study
            </Link>
            .
          </p>
        </div>
      </div>
      <div id="faq" className="mt-16 scroll-mt-24">
        <SectionHeading
          eyebrow="FAQ"
          title="Questions brands ask about a campus marketing agency."
          intro="The same answers are in the FAQPage structured data on this page."
        />
        <ServiceFaq items={faqs} />
      </div>
      <div className="mt-16 flex flex-col items-start gap-4 rounded-[4px] border-2 border-ink bg-surface-muted p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <p className="font-display text-xl font-bold text-ink">Ready to reach students?</p>
        <Button
          href={brands.cta.href}
          variant="primary"
          size="lg"
          className="!h-auto w-full min-w-0 whitespace-normal text-balance text-center leading-snug sm:w-auto"
        >
          {brands.cta.label}
        </Button>
      </div>
    </div>
  );
}

function StudentsPanel() {
  return (
    <div>
      <p className="max-w-2xl text-base leading-relaxed text-[color:var(--muted-on-light)] sm:text-lg">
        {students.intro}
      </p>
      <div className="mt-14">
        <CapabilityBlock block={students.howItWorks} imageSide="right" />
      </div>
      <div className="mt-16">
        <h3 className="font-display text-display-sm font-bold text-ink">What&apos;s in it for you</h3>
        <div className="mt-8">
          <IconCardGrid cards={students.perks} />
        </div>
      </div>
      <div className="mt-16 flex flex-col items-start gap-4 rounded-[4px] border-2 border-ink bg-surface-muted p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <p className="font-display text-xl font-bold text-ink">Get paid to rep brands you love.</p>
        <Button href={students.cta.href} variant="lime" size="lg">
          {students.cta.label}
        </Button>
      </div>
    </div>
  );
}

export default function ServicesPage() {
  const faqs = servicesHubFaqs();
  const reading = servicesHubReading();
  return (
    <>
      <FaqPageJsonLd items={faqs} path="/services" />
      <WebPageJsonLd name={servicesTitle} description={servicesHub.description} path="/services" />
      <ServicesJsonLd />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
        ]}
      />
      <Section tone="light" id="for-brands" className="scroll-mt-24">
        <SectionHeading
          as="h1"
          eyebrow="Services"
          title={servicesHub.heroTitle}
          intro={servicesHub.intro}
          align="center"
        />
        <div className="mt-10">
          <Link
            href="/build-a-campaign"
            className="group mx-auto flex w-full max-w-md items-center justify-between gap-4 rounded-[4px] border-2 border-ink bg-[color:var(--accent-2)] px-5 py-4 shadow-[5px_5px_0_var(--ink)] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[7px_7px_0_var(--ink)]"
          >
            <span className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-ink" />
              <span className="font-display text-base font-bold text-ink sm:text-lg">Build a Campaign</span>
            </span>
            <span className="mono-label text-[11px] font-bold text-ink/70 transition-transform group-hover:translate-x-1">
              Build it →
            </span>
          </Link>
        </div>
        <div className="mt-12">
          <BrandsPanel faqs={faqs} reading={reading} />
        </div>
      </Section>
      <Section tone="muted" id="for-students" className="scroll-mt-24">
        <SectionHeading
          eyebrow="Ambassador network"
          title="Apply to the ambassador roster."
        />
        <div className="mt-10">
          <StudentsPanel />
        </div>
      </Section>
    </>
  );
}
