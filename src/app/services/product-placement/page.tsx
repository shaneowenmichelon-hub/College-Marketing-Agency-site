import Link from "next/link";
import { PackageOpen } from "lucide-react";
import { ServicePage } from "@/components/services/ServicePage";
import { getStat } from "@/site.config";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Greek life product placement",
  description:
    "Greek-life product placement with dedicated media deliverables for each sorority (chapter). Custom quotes based on campuses and scope.",
  path: "/services/product-placement",
});

export default function ProductPlacementPage() {
  return (
    <ServicePage
      slug="product-placement"
      icon={PackageOpen}
      eyebrow="Product Placement"
      title="Product placed with Greek life and campus social leaders."
      intro="Collegiate Agency places product with a sorority (chapter), with dedicated media deliverables for each sorority (chapter). The quote is custom, based on campuses and scope."
      overview={[
        "Product goes to campus social leaders and a sorority (chapter), instead of only appearing on a flyer after the fact. Each sorority (chapter) gets its own media deliverables.",
        `A brand chooses campuses from the published network of ${getStat("campuses")} campuses, or names the campuses that matter, then sets how many sororities (chapters) to include. The quote is custom, based on campuses and scope, and Collegiate Agency confirms a custom quote (events $1,000 to $150,000) within one business day.`,
      ]}
      tacticsHeading="What a sorority (chapter) placement includes."
      tactics={[
        {
          title: "Quoted per sorority (chapter)",
          body: "The quote is custom, based on campuses and scope. Contact us.",
        },
        {
          title: "Campus social leaders",
          body: "Product is placed directly with the students who already move things through their own circles.",
        },
        {
          title: "Media deliverables",
          body: "Each sorority (chapter) comes with dedicated media deliverables.",
        },
        {
          title: "Sorority count",
          body: "A brand sets how many sororities (chapters) to include. Each one is a custom quote based on campuses and scope.",
        },
        {
          title: "Student organisations",
          body: "The same channel covers Greek life and student organisations when the brief calls for both.",
        },
        {
          title: "Stack it with ambassadors",
          body: "Product placement is an add-on on the ambassador quote, and the campaign builder can include both.",
        },
      ]}
      processHeading="How a placement gets scoped."
      steps={[
        {
          title: "Name the campuses",
          body: "Pick schools from the published network, or tell Collegiate Agency which campuses matter.",
        },
        {
          title: "Set the sororities",
          body: "Each sorority (chapter) is a custom quote based on campuses and scope.",
        },
        {
          title: "Collect the media",
          body: "Each sorority (chapter) has dedicated media deliverables.",
        },
        {
          title: "Confirm the price",
          body: "Collegiate Agency replies within one business day with a custom quote (events $1,000 to $150,000).",
        },
      ]}
      proof={[
        { value: getStat("campuses"), label: "campuses in the network" },
        { value: "Custom", label: "quote per sorority (chapter)" },
      ]}
      afterHero={
        <div className="rounded-2xl border border-[color:var(--border-on-light)] bg-surface p-6 shadow-soft">
          <h2 className="font-display text-xl font-bold text-ink">Greek life product placement for brands.</h2>
          <p className="mt-3 text-sm leading-relaxed text-[color:var(--muted-on-light)] sm:text-base">
            This page is the product placement service: product goes to a sorority (chapter) with dedicated media deliverables. Brands looking for sorority PR or a{" "}
            <Link href="/insights/greek-life-marketing-agency" className="font-semibold text-accent hover:underline">
              Greek life marketing agency
            </Link>{" "}
            should start with that guide.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[color:var(--muted-on-light)] sm:text-base">
            Brands comparing a{" "}
            <Link href="/insights/college-marketing-agency" className="font-semibold text-accent hover:underline">
              college marketing agency
            </Link>{" "}
            can use that checklist. A published example is the{" "}
            <Link
              href="/work/nutrl-night-school-tour-product-placement"
              className="font-semibold text-accent hover:underline"
            >
              NÜTRL Night School Tour product placement
            </Link>{" "}
            case study.
          </p>
        </div>
      }
      secondaryCta={{ label: "See pricing", href: "/pricing" }}
      hidePedigree
    />
  );
}
