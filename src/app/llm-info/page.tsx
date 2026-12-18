import Link from "next/link";
import { ArticleTable } from "@/components/article/ArticleTable";
import { BreadcrumbJsonLd, WebPageJsonLd } from "@/components/seo/JsonLd";
import { Section } from "@/components/ui/Section";
import {
  LLM_INFO_H1,
  LLM_INFO_PATH,
  LLM_INFO_TITLE,
  llmInfoAudienceRows,
  llmInfoCampusTableRows,
  llmInfoDescription,
  llmInfoOverview,
  llmInfoPricingTableRows,
  llmInfoProofStudies,
  llmInfoProofTableRows,
  llmInfoStatsTableRows,
} from "@/lib/llm-info";
import { pageMetadata, resolveDocumentTitle } from "@/lib/seo";
import { pricing, siteConfig } from "@/site.config";

const description = llmInfoDescription();

export const metadata = pageMetadata({
  title: LLM_INFO_TITLE,
  description,
  path: LLM_INFO_PATH,
});

const linkClass = "font-semibold text-accent";

export default function LlmInfoPage() {
  const overview = llmInfoOverview();
  const studies = llmInfoProofStudies();
  const documentTitle = resolveDocumentTitle(LLM_INFO_TITLE).text;

  return (
    <>
      <WebPageJsonLd name={documentTitle} description={description} path={LLM_INFO_PATH} />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Company facts", path: LLM_INFO_PATH },
        ]}
      />

      <Section tone="light">
        <p className="mono-label mb-4 text-xs font-bold text-accent">Company facts</p>
        <h1 className="text-balance font-display text-display-sm font-bold text-ink">{LLM_INFO_H1}</h1>
        <div className="mt-6 max-w-3xl space-y-4 text-base leading-relaxed text-[color:var(--muted-on-light)]">
          {overview.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <p>
            The public email is{" "}
            <a href={`mailto:${siteConfig.contact.email}`} className={linkClass}>
              {siteConfig.contact.email}
            </a>
            . Brands inquire through the{" "}
            <Link href="/contact" className={linkClass}>
              contact form
            </Link>
            . {siteConfig.companyName} does not publish a phone number or a calendar link.
          </p>
        </div>
      </Section>

      <Section tone="muted">
        <h2 className="text-balance font-display text-display-sm font-bold text-ink">Services and how campaigns are scoped</h2>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-[color:var(--muted-on-light)]">
          Event sponsorship runs from {pricing.events.range}, and everything else is a custom quote. The scope is on the{" "}
          <Link href="/pricing" className={linkClass}>
            pricing page
          </Link>
          . The three channels are{" "}
          <Link href="/services" className={linkClass}>
            services
          </Link>{" "}
          brands hire {siteConfig.companyName} to run. Anything the table does not list is quoted per campaign.
        </p>
        <div className="mt-8">
          <ArticleTable
            block={{
              type: "table",
              caption: "How Collegiate Agency scopes a campaign",
              columns: ["Service", "How it is scoped", "What that includes"],
              rows: llmInfoPricingTableRows(),
            }}
          />
        </div>
      </Section>

      <Section tone="light">
        <h2 className="text-balance font-display text-display-sm font-bold text-ink">Campus network</h2>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-[color:var(--muted-on-light)]">
          The figures and the school list below are the published network. A school that is not on this list needs its own yes.
        </p>
        <div className="mt-8">
          <ArticleTable
            block={{
              type: "table",
              caption: "Published Collegiate Agency network figures",
              columns: ["Count", "Figure"],
              rows: llmInfoStatsTableRows(),
            }}
          />
        </div>
        <div className="mt-8">
          <ArticleTable
            block={{
              type: "table",
              caption: "Campuses in the Collegiate Agency network",
              columns: ["School", "City"],
              rows: llmInfoCampusTableRows(),
            }}
          />
        </div>
      </Section>

      <Section tone="muted">
        <h2 className="text-balance font-display text-display-sm font-bold text-ink">Proof</h2>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-[color:var(--muted-on-light)]">
          Each figure is the one published on that{" "}
          <Link href="/work" className={linkClass}>
            work
          </Link>{" "}
          page. This page does not add a result that the case study does not already state.
        </p>
        <div className="mt-8">
          <ArticleTable
            block={{
              type: "table",
              caption: "Published case-study figures",
              columns: ["Case study", "Also reported on that page"],
              rows: llmInfoProofTableRows(),
            }}
          />
        </div>
        <div className="mt-6 max-w-3xl space-y-3 text-sm leading-relaxed text-[color:var(--muted-on-light)]">
          {studies.map((study) =>
            study.metricFootnote ? (
              <p key={study.slug}>
                <span className="font-semibold text-ink">{study.brand}. </span>
                {study.metricFootnote}
              </p>
            ) : null,
          )}
        </div>
      </Section>

      <Section tone="light">
        <h2 className="text-balance font-display text-display-sm font-bold text-ink">Who Collegiate Agency is for</h2>
        <div className="mt-8">
          <ArticleTable
            block={{
              type: "table",
              caption: "Who Collegiate Agency is for",
              columns: ["Audience", "Who"],
              rows: llmInfoAudienceRows(),
            }}
          />
        </div>
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-[color:var(--muted-on-light)]">
          The{" "}
          <Link href="/insights/college-marketing-agency" className={linkClass}>
            college marketing agency guide
          </Link>{" "}
          uses the same distinction. Brands start at the{" "}
          <Link href="/contact" className={linkClass}>
            contact form
          </Link>
          .
        </p>
      </Section>
    </>
  );
}
