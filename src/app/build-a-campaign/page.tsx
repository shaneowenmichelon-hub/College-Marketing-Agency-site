import Link from "next/link";
import { Section } from "@/components/ui/Section";
import { Container } from "@/components/ui/Container";
import { ArticleTable } from "@/components/article/ArticleTable";
import { BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { FaqPageJsonLd, ServiceFaq } from "@/components/services/ServiceFaq";
import { CopyBlocks } from "@/components/seo/CopyBlocks";
import { SectionHeading } from "@/components/SectionHeading";
import { CampaignBuilder } from "@/components/campaign/CampaignBuilder";
import {
  BUILD_DESCRIPTION,
  BUILD_FAQ_TITLE,
  BUILD_H1,
  BUILD_TITLE,
  buildFaqs,
  buildGets,
  buildLead,
  buildStepsIntro,
  buildTable,
} from "@/lib/indexable-pages";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: BUILD_TITLE,
  description: BUILD_DESCRIPTION,
  path: "/build-a-campaign",
});

export default function BuildACampaignPage() {
  const faqs = buildFaqs();
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Create a Campaign", path: "/build-a-campaign" },
        ]}
      />
      <FaqPageJsonLd items={faqs} path="/build-a-campaign" />
      <Section tone="light" className="pb-0">
        <SectionHeading as="h1" eyebrow="Build a campaign" title={BUILD_H1} />
        <CopyBlocks blocks={buildLead()} className="mt-6 max-w-3xl" />
      </Section>
      <Section tone="light" className="pt-10">
        <Container className="px-0">
          <CampaignBuilder />
        </Container>
      </Section>
      <Section tone="muted">
        <CopyBlocks blocks={buildStepsIntro()} />
        <ArticleTable block={buildTable()} />
        <CopyBlocks blocks={buildGets()} />
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-[color:var(--muted-on-light)] sm:text-lg">
          Before a brand sends a campaign, the{" "}
          <Link
            href="/insights/college-marketing-agency"
            className="font-semibold text-accent underline decoration-accent/30 underline-offset-2 hover:decoration-accent"
          >
            college marketing agency
          </Link>{" "}
          guide covers how to choose a partner, and{" "}
          <Link
            href="/insights/college-marketing-campaigns"
            className="font-semibold text-accent underline decoration-accent/30 underline-offset-2 hover:decoration-accent"
          >
            college advertising campaign management
          </Link>{" "}
          covers how the work is run.{" "}
          <Link
            href="/insights/campus-recruiting-marketing"
            className="font-semibold text-accent underline decoration-accent/30 underline-offset-2 hover:decoration-accent"
          >
            College recruitment advertising
          </Link>
          ,{" "}
          <Link
            href="/insights/college-street-team-marketing"
            className="font-semibold text-accent underline decoration-accent/30 underline-offset-2 hover:decoration-accent"
          >
            college street teams
          </Link>
          ,{" "}
          <Link
            href="/insights/college-sports-marketing-agency"
            className="font-semibold text-accent underline decoration-accent/30 underline-offset-2 hover:decoration-accent"
          >
            college sports event marketing
          </Link>
          , and the{" "}
          <Link
            href="/insights/switching-campus-marketing-agencies"
            className="font-semibold text-accent underline decoration-accent/30 underline-offset-2 hover:decoration-accent"
          >
            agency transition process
          </Link>{" "}
          sit in their own guides, and a product-placement example is the{" "}
          <Link
            href="/work/nutrl-night-school-tour-product-placement"
            className="font-semibold text-accent underline decoration-accent/30 underline-offset-2 hover:decoration-accent"
          >
            NÜTRL Night School Tour
          </Link>
          : the sponsorship drove 350 venue case buys, 75 additional cases through local organization partners, roughly 5M social insights, and an estimated $175,000 in paid media value.
        </p>
      </Section>
      <Section id="faq" tone="light" className="scroll-mt-24">
        <SectionHeading as="h2" eyebrow="FAQ" title={BUILD_FAQ_TITLE} />
        <ServiceFaq items={faqs} />
      </Section>
    </>
  );
}
